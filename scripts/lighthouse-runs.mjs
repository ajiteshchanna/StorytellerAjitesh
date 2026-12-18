/*
 * Runs Lighthouse several times per device profile against a production server and reports
 * the median. Usage: node scripts/lighthouse-runs.mjs [url] [runs] [outDir]
 * Needs Edge or Chrome (CHROME_PATH), and fetches lighthouse through npx (free, no account).
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const url = process.argv[2] ?? "http://localhost:3199/";
const runs = Number(process.argv[3] ?? 3);
const out = process.argv[4] ?? "design/homepage/lighthouse-3-2";
const only = process.argv[5]; // "mobile" or "desktop"
mkdirSync(out, { recursive: true });
process.env.CHROME_PATH ??= "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";

const median = (values) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
const summary = {};

for (const profile of ["mobile", "desktop"]) {
  if (only && only !== profile) continue;
  const rows = [];
  // One run that is thrown away: the first request for each image size makes the server resize it.
  execFileSync("npx", ["--yes", "lighthouse", url, "--output=json", `--output-path=${out}/warm.json`, "--quiet",
    "--chrome-flags=--headless=new --no-sandbox", ...(profile === "desktop" ? ["--preset=desktop"] : [])], { stdio: "ignore", shell: true });
  for (let run = 1; run <= runs; run++) {
    const file = `${out}/${profile}-${run}.json`;
    const args = ["--yes", "lighthouse", url, "--output=json", `--output-path=${file}`, "--quiet",
      "--chrome-flags=--headless=new --no-sandbox"];
    if (profile === "desktop") args.push("--preset=desktop");
    execFileSync("npx", args, { stdio: "ignore", shell: true });
    const report = JSON.parse(readFileSync(file, "utf8"));
    const a = report.audits;
    const cat = (id) => Math.round(report.categories[id].score * 100);
    rows.push({
      perf: cat("performance"), a11y: cat("accessibility"), bp: cat("best-practices"), seo: cat("seo"),
      fcp: Math.round(a["first-contentful-paint"].numericValue),
      lcp: Math.round(a["largest-contentful-paint"].numericValue),
      tbt: Math.round(a["total-blocking-time"].numericValue),
      cls: +a["cumulative-layout-shift"].numericValue.toFixed(4),
      si: Math.round(a["speed-index"].numericValue),
      bytes: Math.round(a["total-byte-weight"].numericValue / 1024),
    });
    console.log(profile, run, JSON.stringify(rows.at(-1)));
  }
  const med = Object.fromEntries(Object.keys(rows[0]).map((k) => [k, median(rows.map((r) => r[k]))]));
  summary[profile] = { runs: rows, median: med };
  console.log(profile, "MEDIAN", JSON.stringify(med));
}
writeFileSync(`${out}/summary${only ? "-" + only : ""}.json`, JSON.stringify(summary, null, 2));
