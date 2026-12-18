/*
 * Checks that what the server draws for the hero before any script runs (the capped pen and the
 * bottle, placed with container units) is where the engine puts them at the start of the
 * sequence: so nothing jumps when the engine takes over. Needs `npm run dev`.
 *   node scripts/verify-ssr-pose.mjs [origin]
 */
import { chromium } from "playwright-core";

const origin = process.argv[2] ?? "http://localhost:3000";
const browser = await chromium.launch({ channel: "msedge" });
const SIZES = [[360, 740], [390, 844], [768, 1024], [1280, 720], [1440, 900]];

/** Rects of the visible stage's parts, relative to the stage. */
const read = () => {
  const root = [...document.querySelectorAll("[data-stage]")].find((e) => e.offsetParent !== null);
  const stage = root.children[1];
  const box = stage.getBoundingClientRect();
  const parts = [...stage.querySelectorAll(":scope > div")].map((e) => e.getBoundingClientRect());
  const images = [...stage.querySelectorAll("svg image")].slice(0, 1).map((e) => e.getBoundingClientRect());
  return [...parts, ...images].map((r) => ({ x: r.x - box.x, y: r.y - box.y, w: r.width, h: r.height }));
};

let worst = 0;
for (const [width, height] of SIZES) {
  // The page as the server drew it: its scripts are not allowed to load (so the no-script style,
  // which swaps the stage for the words, does not apply either).
  const server = await browser.newContext({ viewport: { width, height } });
  const a = await server.newPage();
  await a.route("**/*.js*", (route) => route.abort());
  await a.goto(origin + "/", { waitUntil: "load" });
  await a.waitForTimeout(800);
  const before = await a.evaluate(read);
  await server.close();

  const live = await browser.newContext({ viewport: { width, height } });
  const b = await live.newPage();
  await b.goto(origin + "/", { waitUntil: "networkidle" });
  await b.waitForSelector("[data-ready]", { state: "attached" });
  await b.evaluate(() => window.heroStage.seek(0));
  await b.waitForTimeout(200);
  const after = await b.evaluate(read);
  await live.close();

  const gap = before.map((p, i) => Math.max(...["x", "y", "w", "h"].map((k) => Math.abs(p[k] - after[i][k]))));
  worst = Math.max(worst, ...gap);
  console.log(width, "parts", before.length, "largest difference (px):", gap.map((g) => +g.toFixed(2)).join(" "));
}
console.log("worst:", +worst.toFixed(2), "px");
await browser.close();
