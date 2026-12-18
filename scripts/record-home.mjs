/*
 * Records the whole scrolling experience of the home page against a production build.
 *   npx next start -p 3199     then     node scripts/record-home.mjs [origin]
 * The video needs Playwright's free ffmpeg once: npx playwright-core install ffmpeg
 */
import { chromium } from "playwright-core";

const origin = process.argv[2] ?? "http://localhost:3199";
const out = "design/homepage";
const size = { width: 1280, height: 720 };
const video = { width: 960, height: 540 }; // Smaller output: the file stays under about 10 MB.

const browser = await chromium.launch({ channel: "msedge" });
const context = await browser.newContext({ viewport: size, recordVideo: { dir: out, size: video } });
const page = await context.newPage();
await page.goto(origin + "/", { waitUntil: "networkidle" });
await page.waitForSelector("[data-ready]", { state: "attached" });

// The hero writes itself first.
await page.waitForTimeout(9400);

/** Eased scroll to a page position, one frame at a time. */
const scrollTo = (target, seconds) =>
  page.evaluate(
    ([to, ms]) =>
      new Promise((done) => {
        const from = scrollY;
        const begin = performance.now();
        const tick = (now) => {
          const u = Math.min(1, (now - begin) / ms);
          const e = u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2;
          window.scrollTo(0, from + (to - from) * e);
          if (u < 1) requestAnimationFrame(tick);
          else done();
        };
        requestAnimationFrame(tick);
      }),
    [target, seconds * 1000],
  );
const top = (id) => page.evaluate((i) => document.getElementById(i).getBoundingClientRect().top + scrollY, id);

await scrollTo((await top("storyteller")) - 70, 2.2);
await page.waitForTimeout(2600);
const films = await top("films");
await scrollTo(films + 200, 2.4);
await page.waitForTimeout(800);
await scrollTo(films + 3000, 8); // Down the filmstrip, a frame at a time.
await page.waitForTimeout(600);
await scrollTo((await top("words")) - 60, 2.4);
await page.waitForTimeout(2200);
await scrollTo((await top("process")) - 60, 2.4);
await page.waitForTimeout(3000);
await scrollTo((await top("lab")) - 60, 2.4);
await page.waitForTimeout(2600);
await scrollTo((await top("journey")) - 60, 2.4);
await page.waitForTimeout(2600);
await scrollTo((await top("contact")) - 60, 2.4);
await page.waitForTimeout(1500);
await scrollTo(await page.evaluate(() => document.documentElement.scrollHeight), 2.4);
await page.waitForTimeout(3200); // The seal is pressed.
await scrollTo(0, 5); // And back up: the thread is rubbed out as the page rises.
await page.waitForTimeout(800);

const recording = page.video();
await context.close();
await recording.saveAs(`${out}/home-scroll.webm`);
await recording.delete();
await browser.close();
console.log("saved", `${out}/home-scroll.webm`);
