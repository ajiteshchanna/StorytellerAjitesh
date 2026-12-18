/*
 * Measures the home page against a production build: load metrics, bytes, and frame pacing
 * during the introduction and during a scripted scroll through the whole page.
 *   npm run build && npx next start -p 3199     (in another terminal)
 *   node scripts/perf-home.mjs [origin]
 * A visible Edge window opens, because headless frame rates are not representative.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { chromium } from "playwright-core";

const origin = process.argv[2] ?? "http://localhost:3199";
const out = "design/homepage";

const browser = await chromium.launch({ channel: "msedge", headless: false });

async function run(name, viewport, throttle) {
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();
  await page.addInitScript(() => {
    window.__vitals = { lcp: 0, cls: 0, longTasks: [] };
    new PerformanceObserver((list) => list.getEntries().forEach((e) => (window.__vitals.lcp = e.startTime))).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((list) => list.getEntries().forEach((e) => !e.hadRecentInput && (window.__vitals.cls += e.value))).observe({ type: "layout-shift", buffered: true });
    new PerformanceObserver((list) => list.getEntries().forEach((e) => window.__vitals.longTasks.push(e.duration))).observe({ type: "longtask", buffered: true });
  });
  const session = await context.newCDPSession(page);
  await session.send("Network.enable");
  await session.send("Performance.enable");
  if (throttle > 1) await session.send("Emulation.setCPUThrottlingRate", { rate: throttle });
  const kinds = new Map();
  const sizes = { script: 0, image: 0, font: 0, document: 0, stylesheet: 0, other: 0 };
  session.on("Network.responseReceived", (e) => kinds.set(e.requestId, e.type));
  session.on("Network.loadingFinished", (e) => {
    const type = (kinds.get(e.requestId) ?? "Other").toLowerCase();
    const key = type in sizes ? type : "other";
    sizes[key] += e.encodedDataLength;
  });

  await page.goto(origin + "/", { waitUntil: "networkidle" });
  await page.waitForSelector("[data-ready]", { state: "attached" });
  const kb = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Math.round(v / 1024)]));
  const atLoad = kb(sizes);
  const loadVitals = await page.evaluate(() => ({ ...window.__vitals, longTasks: [...window.__vitals.longTasks] }));
  const blocking = (list) => Math.round(list.reduce((sum, d) => sum + Math.max(0, d - 50), 0));

  // The introduction plays by itself; measure frame times across it.
  const intro = await page.evaluate(async () => {
    const deltas = [];
    let last = await new Promise(requestAnimationFrame);
    const end = last + 8800;
    while (last < end) {
      const now = await new Promise(requestAnimationFrame);
      deltas.push(now - last);
      last = now;
    }
    return deltas;
  });

  // Then a steady scroll through the whole page, 700 px per second.
  const scrolled = await page.evaluate(async () => {
    const deltas = [];
    const total = document.documentElement.scrollHeight - innerHeight;
    let last = await new Promise(requestAnimationFrame);
    const begin = last;
    while (scrollY < total - 1) {
      const now = await new Promise(requestAnimationFrame);
      deltas.push(now - last);
      last = now;
      scrollTo(0, Math.min(total, ((now - begin) / 1000) * 700));
    }
    return deltas;
  });
  await page.waitForTimeout(1500);
  const afterScroll = kb(sizes);
  const finalVitals = await page.evaluate(() => ({ cls: window.__vitals.cls, longTasks: [...window.__vitals.longTasks] }));
  const metrics = Object.fromEntries((await session.send("Performance.getMetrics")).metrics.map((m) => [m.name, m.value]));

  const stat = (deltas) => {
    const sorted = [...deltas].sort((a, b) => a - b);
    const mean = deltas.reduce((a, b) => a + b, 0) / deltas.length;
    return {
      frames: deltas.length,
      averageFps: +(1000 / mean).toFixed(1),
      p95FrameMs: +sorted[Math.floor(sorted.length * 0.95)].toFixed(1),
      p99FrameMs: +sorted[Math.floor(sorted.length * 0.99)].toFixed(1),
      worstFrameMs: +sorted.at(-1).toFixed(1),
      framesOver25ms: deltas.filter((d) => d > 25).length,
    };
  };
  await context.close();
  return {
    viewport: `${viewport.width}x${viewport.height}`,
    cpuThrottle: throttle,
    lcpMs: Math.round(loadVitals.lcp),
    clsAtLoad: +loadVitals.cls.toFixed(4),
    clsAfterFullScroll: +finalVitals.cls.toFixed(4),
    totalBlockingMsAtLoad: blocking(loadVitals.longTasks),
    longTasksDuringWholeVisit: finalVitals.longTasks.length,
    transferKBAtLoad: atLoad,
    transferKBAfterFullScroll: afterScroll,
    jsHeapMB: Math.round(metrics.JSHeapUsedSize / 1048576),
    domNodes: metrics.Nodes,
    introduction: stat(intro),
    scrolling: stat(scrolled),
  };
}

const runs = [
  await run("desktop", { width: 1440, height: 900 }, 1),
  await run("laptop", { width: 1280, height: 720 }, 1),
  await run("phone, CPU slowed 4x", { width: 390, height: 844 }, 4),
];
const probe = await browser.newPage();
const gpu = await probe.evaluate(() => {
  const gl = document.createElement("canvas").getContext("webgl");
  const info = gl?.getExtension("WEBGL_debug_renderer_info");
  return info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : "unknown";
});
await browser.close();

const file = `${out}/results.json`;
const previous = JSON.parse(readFileSync(file, "utf8"));
writeFileSync(file, JSON.stringify({ ...previous, performance: runs, gpu }, null, 2));
console.log(gpu);
for (const r of runs) console.log(JSON.stringify(r, null, 1));
