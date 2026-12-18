/*
 * Loads pages in a clean browser (fresh profile, no extensions) and reports any hydration
 * warning and any attribute on <html> or <body> that the server did not send.
 * Start `npm run dev` first, then:  node scripts/check-hydration.mjs [origin]
 */
import { chromium } from "playwright-core";

const origin = process.argv[2] ?? "http://localhost:3000";
const pages = ["/", "/manuscript-lab", "/calibration", "/about"];
const browser = await chromium.launch({ channel: "msedge" });
const args = await browser.version();
console.log("browser", args);

for (const path of pages) {
  const raw = await (await fetch(origin + path)).text();
  const sent = (tag) => (raw.match(new RegExp(`<${tag}\\b([^>]*)>`))?.[1] ?? "").match(/[\w-]+(?==)/g) ?? [];
  const context = await browser.newContext();
  const page = await context.newPage();
  const messages = [];
  page.on("console", (m) => ["error", "warning"].includes(m.type()) && messages.push(m.text().slice(0, 240)));
  page.on("pageerror", (e) => messages.push(e.message.slice(0, 240)));
  await page.goto(origin + path, { waitUntil: "networkidle" });
  await page.waitForTimeout(800);
  const live = await page.evaluate(() => ({
    html: [...document.documentElement.attributes].map((a) => a.name),
    body: [...document.body.attributes].map((a) => a.name),
  }));
  const extra = (tag) => live[tag].filter((name) => !sent(tag).includes(name));
  console.log(path, {
    addedToHtml: extra("html"),
    addedToBody: extra("body"),
    webcrx: live.html.concat(live.body).filter((n) => n.includes("webcrx")),
    hydrationMessages: messages.filter((m) => /hydrat|did not match|webcrx/i.test(m)),
    otherMessages: messages.filter((m) => !/hydrat|did not match|webcrx|favicon|404/i.test(m)),
  });
  await context.close();
}
await browser.close();
