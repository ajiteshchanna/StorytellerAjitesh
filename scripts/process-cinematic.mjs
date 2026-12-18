/*
 * Phase 4: builds the optimised archive assets from the untouched originals.
 *   originals: design/cinematic-originals/  (kept out of public/, never served)
 *   outputs:   public/assets/cinematic/*.webp
 * Alpha is preserved. The binoculars and compass carry an opaque brown halo, removed by cutout-halo.mjs.
 * Run: node scripts/process-cinematic.mjs
 */
import sharp from "sharp";
import { statSync } from "node:fs";
import { join } from "node:path";
import { cutHalo } from "./cutout-halo.mjs";

const pub = "public/assets/cinematic";
const orig = "design/cinematic-originals";

const jobs = [
  { src: "ancient-books.png", out: "books.webp", width: 900 },
  { src: "binoculars.png", out: "binoculars.webp", width: 800, halo: true },
  { src: "brass-clip.png", out: "clip.webp", width: 360 },
  { src: "cinema-camera.png", out: "camera.webp", width: 700 },
  { src: "compass.png", out: "compass.webp", width: 800, halo: true },
  { src: "film-reel.png", out: "reel.webp", width: 900 },
  { src: "landscape-sketch.png", out: "sketch.webp", width: 900 },
  { src: "quill-inkwell.png", out: "quill.webp", width: 640 },
  { src: "torn-pape.png", out: "torn-paper.webp", width: 1400 },
  { src: "parchment.webp", out: "parchment.webp", width: 1400, q: 74 },
  { src: "leather.webp", out: "leather.webp", width: 1200, q: 72 },
];

for (const j of jobs) {
  const input = join(orig, j.src);
  const img = j.halo ? await cutHalo(input, j.width) : sharp(input).resize({ width: j.width, withoutEnlargement: true });
  const out = join(pub, j.out);
  await img.webp({ quality: j.q ?? 82, alphaQuality: 90, effort: 6 }).toFile(out);
  console.log(`${j.src} -> ${j.out}  ${(statSync(input).size / 1024) | 0} KB -> ${(statSync(out).size / 1024) | 0} KB`);
}
