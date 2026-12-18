/*
 * Checks the pen animation in a real browser (the installed Microsoft Edge).
 * Start `npm run dev` first, then:  node scripts/verify-manuscript-lab.mjs [url]
 * Writes screenshots and results.json to design/manuscript-lab.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "playwright-core";

const url = `${process.argv[2] ?? "http://localhost:3000"}/manuscript-lab`;
const out = "design/manuscript-lab";
const VIEWPORTS = [
  [360, 740],
  [390, 844],
  [768, 1024],
  [1280, 720],
  [1440, 900],
];
const SAMPLES = 900;

mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: "msedge" });
const results = { viewports: {}, prototypePace: {} };
const errors = [];

async function open(options, pace = "introduction") {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() !== "error" && message.type() !== "warning") return;
    if (message.location().url.endsWith("/favicon.ico")) return; // The site has no icon yet.
    errors.push(`${message.text()} ${message.location().url}`);
  });
  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForSelector("[data-ready]");
  await page.waitForFunction(() => window.manuscriptLab?.duration() > 0);
  await page.getByLabel("Pace").selectOption(pace);
  await page.waitForTimeout(400);
  // Keep the development badge out of the screenshots.
  await page.addStyleTag({ content: "nextjs-portal { display: none !important }" });
  await page.evaluate(() => Promise.all([...document.images].map((image) => image.decode())));
  return { context, page };
}

const sweep = (page, samples) =>
  page.evaluate((count) => {
    const lab = window.manuscriptLab;
    return Array.from({ length: count + 1 }, (_, i) => {
      lab.seek(i / count);
      return lab.inspect();
    });
  }, samples);

const largestStep = (frames) =>
  Math.max(...frames.slice(1).map((f, i) => Math.hypot(f.nib.x - frames[i].nib.x, f.nib.y - frames[i].nib.y)));

for (const [pace, width, height] of [
  ...VIEWPORTS.map(([w, h]) => ["introduction", w, h]),
  ...VIEWPORTS.map(([w, h]) => ["prototype", w, h]),
]) {
  const { context, page } = await open({ viewport: { width, height } }, pace);
  const frames = await sweep(page, SAMPLES);
  const writing = frames.filter((f) => f.error !== null);

  // Ink may only change while writing.
  const stray = frames.slice(1).filter((f, i) => {
    const before = frames[i];
    return f.phase !== "write" && before.phase !== "write" && Math.abs(f.ink - before.ink) > 0.01;
  }).length;
  const shrank = frames.slice(1).filter((f, i) => f.ink < frames[i].ink - 0.01).length;

  // A continuous path gives steps four times smaller when sampled four times as often.
  const fine = await sweep(page, SAMPLES * 4);

  // The same progress must give the same picture whatever came before it.
  const mismatches = await page.evaluate((count) => {
    const lab = window.manuscriptLab;
    const read = (i) => {
      lab.seek(i / count);
      return JSON.stringify(lab.inspect());
    };
    const forward = Array.from({ length: count + 1 }, (_, i) => read(i));
    let different = 0;
    for (let i = count; i >= 0; i--) if (read(i) !== forward[i]) different++;
    for (let n = 0; n < 500; n++) {
      const i = (n * 7919) % (count + 1); // Scattered jumps, as in very fast scrolling.
      if (read(i) !== forward[i]) different++;
    }
    return different;
  }, 300);

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

  if (pace === "introduction") {
    for (const [name, progress] of [["capped", 0], ["writing", 0.7], ["finished", 1]]) {
      await page.evaluate((p) => window.manuscriptLab.seek(p), progress);
      await page.screenshot({ path: `${out}/${width}-${name}.png` });
    }
  }

  // Ink width along strokes, and how the nib's speed varies within strokes (1440 only).
  const character = await page.evaluate(() => {
    const widths = [...document.querySelectorAll('[data-stroke] [data-pieces="0"]')].map((g) =>
      [...g.children].map((path) => Number(path.getAttribute("stroke-width"))),
    );
    return { widths };
  });
  const perStroke = character.widths.map((w) => Math.max(...w) / Math.min(...w));
  // Speed within each stroke: distance per equal step of time, fastest over slowest.
  const byStroke = new Map();
  for (let i = 1; i < fine.length; i++) {
    const [a, b] = [fine[i - 1], fine[i]];
    if (a.error === null || b.error === null || a.stroke !== b.stroke) continue;
    const list = byStroke.get(b.stroke) ?? [];
    list.push(Math.hypot(b.nib.x - a.nib.x, b.nib.y - a.nib.y));
    byStroke.set(b.stroke, list);
  }
  const speedRatios = [...byStroke.values()]
    .filter((list) => list.length >= 12)
    .map((list) => {
      const inner = list.slice(Math.floor(list.length * 0.1), Math.ceil(list.length * 0.9));
      return Math.max(...inner) / Math.min(...inner);
    })
    .sort((x, y) => x - y);

  const record = {
    writingSamples: writing.length,
    maxErrorPx: +Math.max(...writing.map((f) => f.error)).toFixed(3),
    maxStepPx: +largestStep(frames).toFixed(2),
    maxStepPxAt4x: +largestStep(fine).toFixed(2),
    strayInkSamples: stray,
    inkShrankGoingForward: shrank,
    orderDependentFrames: mismatches,
    horizontalOverflowPx: overflow,
    durationSeconds: +(await page.evaluate(() => window.manuscriptLab.duration())).toFixed(2),
    strokeWidthSpreadMax: +Math.max(...perStroke).toFixed(2),
    strokeWidthSpreadMedian: +perStroke.sort((a, b) => a - b)[perStroke.length >> 1].toFixed(2),
    speedRatioWithinStrokeMedian: +speedRatios[speedRatios.length >> 1].toFixed(2),
    speedRatioWithinStrokeMax: +speedRatios.at(-1).toFixed(2),
  };
  (pace === "introduction" ? results.viewports : results.prototypePace)[width] = record;
  console.log(pace, width, record);
  await context.close();
}

// Scroll-driven mode, a resize in the middle, and reduced motion.
{
  const { context, page } = await open({ viewport: { width: 1280, height: 720 } });
  await page.getByLabel("Scroll-driven").check();
  const at = async (fraction) => {
    await page.evaluate((f) => window.scrollTo(0, f * (document.documentElement.scrollHeight - innerHeight)), fraction);
    await page.waitForTimeout(150);
    return page.evaluate(() => window.manuscriptLab.inspect());
  };
  const down = [await at(0.25), await at(0.5), await at(0.75)];
  const up = [await at(0.5), await at(0.25)];
  results.scroll = {
    progressGoingDown: down.map((f) => +f.progress.toFixed(3)),
    progressGoingUp: up.map((f) => +f.progress.toFixed(3)),
    sameFrameBothWays: JSON.stringify(down[0]) === JSON.stringify(up[1]) && JSON.stringify(down[1]) === JSON.stringify(up[0]),
    inkAt75_50_25: [down[2].ink, up[0].ink, up[1].ink].map(Math.round),
  };
  await page.getByLabel("Scroll-driven").uncheck();

  // Once scroll mode is off, scrolling must no longer move the animation.
  results.scroll.detachedWhenOff = await page.evaluate(async () => {
    for (let n = 0; n < 5; n++) {
      document.querySelectorAll('input[type="checkbox"]')[0].click();
      await new Promise((done) => setTimeout(done, 60));
      document.querySelectorAll('input[type="checkbox"]')[0].click();
      await new Promise((done) => setTimeout(done, 60));
    }
    window.manuscriptLab.seek(0.4);
    document.body.style.minHeight = "400vh";
    window.scrollTo(0, 1500);
    await new Promise((done) => setTimeout(done, 300));
    const stayed = window.manuscriptLab.inspect().progress === 0.4;
    document.body.style.minHeight = "";
    window.scrollTo(0, 0);
    return stayed;
  });

  // Resize while a stroke is half written, including across the portrait layout.
  results.resize = [];
  await page.evaluate(() => window.manuscriptLab.seek(0.33));
  for (const [width, height] of [[900, 700], [390, 844], [1440, 900], [1280, 720]]) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(300);
    const f = await page.evaluate(() => window.manuscriptLab.inspect());
    results.resize.push({ width, progress: +f.progress.toFixed(3), errorPx: f.error && +f.error.toFixed(3) });
  }

  // Real playback: alignment read on every animation frame.
  results.playback = await page.evaluate(async () => {
    const lab = window.manuscriptLab;
    lab.setSpeed(2);
    lab.restart();
    let worst = 0;
    let checked = 0;
    const end = performance.now() + (lab.duration() / 2) * 1000 + 300;
    while (performance.now() < end) {
      await new Promise(requestAnimationFrame);
      const f = lab.inspect();
      if (f.error !== null) {
        worst = Math.max(worst, f.error);
        checked++;
      }
    }
    lab.reverse();
    let reverseWorst = 0;
    for (let i = 0; i < 240; i++) {
      await new Promise(requestAnimationFrame);
      const f = lab.inspect();
      if (f.error !== null) reverseWorst = Math.max(reverseWorst, f.error);
    }
    lab.pause();
    return { framesChecked: checked, maxErrorPx: +worst.toFixed(3), maxReverseErrorPx: +reverseWorst.toFixed(3) };
  });
  await context.close();
}
{
  const { context, page } = await open({ viewport: { width: 1280, height: 720 }, reducedMotion: "reduce" });
  const before = await page.evaluate(() => window.manuscriptLab.inspect());
  await page.waitForTimeout(1200);
  const after = await page.evaluate(() => window.manuscriptLab.inspect());
  results.reducedMotion = {
    detected: await page.getByLabel("Reduced motion").isChecked(),
    playDisabled: await page.getByRole("button", { name: "Play" }).isDisabled(),
    unmoved: JSON.stringify(before) === JSON.stringify(after),
    allInkShown: before.ink > 1000,
    textForScreenReaders: await page.getByText("A storyteller", { exact: true }).count(),
  };
  await page.screenshot({ path: `${out}/reduced-motion.png` });
  await context.close();
}
{
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1280, height: 720 } });
  const page = await context.newPage();
  await page.goto(url);
  results.withoutJavaScript = { textVisible: await page.getByText("A storyteller", { exact: true }).isVisible() };
  await context.close();
}

results.consoleErrors = errors;
await browser.close();
writeFileSync(`${out}/results.json`, JSON.stringify(results, null, 2));
console.log(JSON.stringify({ ...results, viewports: undefined }, null, 1));
