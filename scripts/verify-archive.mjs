/*
 * Phase 4 check: loads /films and every film page in Edge at five widths, reports horizontal overflow,
 * console errors, broken images and the external links, and writes full-page screenshots to design/archive.
 * Usage: node scripts/verify-archive.mjs [origin]
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "playwright-core";

const origin = process.argv[2] ?? "http://localhost:3000";
const out = "design/archive";
mkdirSync(out, { recursive: true });
const slugs = ["the-man-who-believed", "kuch-kehna-tha", "alone", "junoon-the-psycho-killer", "chai-ki-tapri"];
const routes = [["films", "/films"], ...slugs.map((s) => [`film-${s}`, `/films/${s}`])];
const widths = [[360, 740], [390, 844], [768, 1024], [1280, 720], [1440, 900]];

const browser = await chromium.launch({ channel: "msedge" });
const results = [];
const problems = [];
const external = new Set();

for (const [w, h] of widths) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  for (const [name, path] of routes) {
    const page = await ctx.newPage();
    page.on("pageerror", (e) => problems.push(`${w} ${path} pageerror: ${e.message}`));
    page.on("console", (m) => ["error", "warning"].includes(m.type()) && problems.push(`${w} ${path} ${m.type()}: ${m.text()}`));
    const res = await page.goto(origin + path, { waitUntil: "networkidle" });
    // scroll through so lazy images load
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } scrollTo(0, 0); });
    await page.waitForTimeout(300);
    const info = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      broken: [...document.images].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src),
      h1: document.querySelectorAll("h1").length,
      links: [...document.querySelectorAll("a[href^='http']")].map((a) => a.href),
      small: [...document.querySelectorAll("a,button,summary")].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && !e.closest(".sr-only") && getComputedStyle(e).position !== "absolute" && r.height < 40 && !e.matches("[tabindex='-1']"); }).map((e) => e.textContent.trim().slice(0, 30)),
    }));
    info.links.forEach((l) => external.add(l));
    results.push({ w, path, status: res.status(), overflow: info.overflow, broken: info.broken, h1: info.h1, small: info.small });
    if (info.overflow > 0) problems.push(`${w} ${path} horizontal overflow ${info.overflow}px`);
    if (info.broken.length) problems.push(`${w} ${path} broken images ${info.broken}`);
    if (res.status() !== 200) problems.push(`${w} ${path} status ${res.status()}`);
    if (w === 1440 || w === 390 || w === 768) await page.screenshot({ path: `${out}/${name}-${w}.jpg`, fullPage: true, type: "jpeg", quality: 80 });
    await page.close();
  }
  await ctx.close();
}
// external links
const linkStatus = {};
for (const l of external) {
  try { const r = await fetch(l, { redirect: "follow", headers: { "user-agent": "Mozilla/5.0" } }); linkStatus[l] = r.status; } catch (e) { linkStatus[l] = `error ${e.message}`; }
}
await browser.close();
writeFileSync(`${out}/results.json`, JSON.stringify({ results, problems, linkStatus }, null, 2));
console.log(JSON.stringify({ problems, linkStatus }, null, 2));
console.log(results.filter((r) => r.small.length).map((r) => `${r.w} ${r.path} small targets: ${r.small}`).slice(0, 6).join("\n"));
