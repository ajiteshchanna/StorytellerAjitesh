/*
 * Records the animation and measures its frame rate. Start `npm run dev` first, then:
 *   node scripts/record-manuscript-lab.mjs [url]
 * The video needs Playwright's free ffmpeg once: npx playwright-core install ffmpeg
 * A visible Edge window opens, because headless frame rates are not representative.
 */
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { chromium } from "playwright-core";

const url = `${process.argv[2] ?? "http://localhost:3000"}/manuscript-lab`;
const out = "design/manuscript-lab";
const size = { width: 1280, height: 720 };

async function open(browser, options) {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForSelector("[data-ready]");
  await page.waitForFunction(() => window.manuscriptLab?.duration() > 0);
  await page.addStyleTag({ content: "nextjs-portal { display: none !important }" });
  await page.evaluate(() => Promise.all([...document.images].map((image) => image.decode())));
  return { context, page };
}

// Video of one complete playback, then a stretch of reverse.
{
  const browser = await chromium.launch({ channel: "msedge" });
  const { context, page } = await open(browser, { viewport: size, recordVideo: { dir: out, size } });
  const duration = await page.evaluate(() => window.manuscriptLab.duration());
  await page.getByRole("button", { name: "Play" }).click();
  await page.waitForTimeout(duration * 1000 + 800);
  await page.getByRole("button", { name: "Reverse" }).click();
  await page.waitForTimeout(5000);
  const video = page.video();
  await context.close();
  await video.saveAs(`${out}/demo.webm`);
  await video.delete();
  await browser.close();
  console.log("video saved; animation length", duration.toFixed(1), "s");
}

async function measure(browser, viewport, throttle) {
  const { context, page } = await open(browser, { viewport });
  const session = await context.newCDPSession(page);
  await session.send("Performance.enable");
  if (throttle > 1) await session.send("Emulation.setCPUThrottlingRate", { rate: throttle });
  const metrics = async () =>
    Object.fromEntries((await session.send("Performance.getMetrics")).metrics.map((m) => [m.name, m.value]));

  await page.waitForTimeout(1500);
  const before = await metrics();
  const deltas = await page.evaluate(async () => {
    const lab = window.manuscriptLab;
    const list = [];
    lab.restart();
    let last = await new Promise(requestAnimationFrame);
    const end = last + lab.duration() * 1000;
    while (last < end) {
      const now = await new Promise(requestAnimationFrame);
      list.push(now - last);
      last = now;
    }
    return list;
  });
  const after = await metrics();
  await context.close();

  const sorted = [...deltas].sort((a, b) => a - b);
  const mean = deltas.reduce((a, b) => a + b, 0) / deltas.length;
  const per = (name) => +(((after[name] - before[name]) / deltas.length) * 1000).toFixed(2);
  return {
    viewport: `${viewport.width}x${viewport.height}`,
    cpuThrottle: throttle,
    frames: deltas.length,
    averageFps: +(1000 / mean).toFixed(1),
    medianFrameMs: +sorted[Math.floor(sorted.length / 2)].toFixed(2),
    p95FrameMs: +sorted[Math.floor(sorted.length * 0.95)].toFixed(2),
    p99FrameMs: +sorted[Math.floor(sorted.length * 0.99)].toFixed(2),
    worstFrameMs: +sorted.at(-1).toFixed(2),
    framesOver25ms: deltas.filter((d) => d > 25).length,
    scriptMsPerFrame: per("ScriptDuration"),
    mainThreadMsPerFrame: per("TaskDuration"),
  };
}

{
  const browser = await chromium.launch({ channel: "msedge", headless: false });
  const performance = [
    await measure(browser, { width: 1440, height: 900 }, 1),
    await measure(browser, size, 1),
    await measure(browser, { width: 390, height: 844 }, 4),
  ];
  const probe = await browser.newPage();
  const gpu = await probe.evaluate(() => {
    const gl = document.createElement("canvas").getContext("webgl");
    const info = gl?.getExtension("WEBGL_debug_renderer_info");
    return info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : "unknown";
  });
  await browser.close();
  const file = `${out}/results.json`;
  const results = JSON.parse(readFileSync(file, "utf8"));
  writeFileSync(file, JSON.stringify({ ...results, performance, gpu }, null, 2));
  console.log(gpu);
  console.table(performance);
}
rmSync(`${out}/.tmp`, { force: true, recursive: true });
