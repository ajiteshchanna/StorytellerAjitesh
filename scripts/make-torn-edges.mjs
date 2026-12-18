/*
 * Phase 4.1: procedural torn-paper masks (vector, a few KB each), used with CSS `mask`.
 *   tear-top-N.svg     paper lies BELOW a ragged line (the paper's top edge)
 *   tear-bottom-N.svg  paper lies ABOVE a ragged line (the paper's bottom edge)
 *   card-N.svg         a whole sheet with ragged edges all round (viewBox 100x100, stretched)
 * Seeded, so the output is repeatable. Run: node scripts/make-torn-edges.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";

const out = "public/assets/cinematic/edges";
mkdirSync(out, { recursive: true });

function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
}

/** y offsets along a line: slow waves, medium waves, fine fibre jitter, and the odd deeper bite. */
function line(r, length, step, amp) {
  const p1 = r() * 6, p2 = r() * 6, p3 = r() * 6;
  const pts = [];
  for (let x = 0; x <= length; x += step * (0.6 + r() * 0.8)) {
    let y = amp * (0.55 * Math.sin(x / (length / 9) + p1) + 0.3 * Math.sin(x / (length / 31) + p2) + 0.15 * Math.sin(x / (length / 83) + p3));
    y += (r() - 0.5) * amp * 0.5;
    if (r() < 0.035) y += amp * (0.5 + r() * 0.6);
    pts.push([x, y]);
  }
  pts.push([length, pts[pts.length - 1][1]]);
  return pts;
}
const f = (n) => n.toFixed(2);

for (const [i, seed] of [1, 2, 3].entries()) {
  const W = 1600, H = 80;
  const r = rng(seed * 7919);
  const top = line(r, W, 9, 22).map(([x, y]) => `L${f(x)},${f(38 + y)}`).join("");
  writeFileSync(`${out}/tear-top-${i + 1}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><path d="M0,${H}${top}L${W},${H}Z"/></svg>`);
  const bottom = line(r, W, 9, 22).map(([x, y]) => `L${f(x)},${f(42 + y)}`).join("");
  writeFileSync(`${out}/tear-bottom-${i + 1}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><path d="M0,0${bottom}L${W},0Z"/></svg>`);

  // a sheet: walk the four sides inward from a 1.8-unit margin
  const m = 1.8, a = 1.7;
  const rc = rng(seed * 104729);
  const t = line(rc, 100, 1.6, a), b = line(rc, 100, 1.6, a), l = line(rc, 100, 1.6, a), rt = line(rc, 100, 1.6, a);
  const path = [
    ...t.map(([x, y]) => [x, m + y]),
    ...rt.map(([y, d]) => [100 - m - d, y]),
    ...b.slice().reverse().map(([x, y]) => [x, 100 - m - y]),
    ...l.slice().reverse().map(([y, d]) => [m + d, y]),
  ].map(([x, y], k) => `${k ? "L" : "M"}${f(Math.min(100, Math.max(0, x)))},${f(Math.min(100, Math.max(0, y)))}`).join("");
  writeFileSync(`${out}/card-${i + 1}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${path}Z"/></svg>`);
}
console.log("done");
