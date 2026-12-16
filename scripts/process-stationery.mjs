/*
 * Builds public/assets/stationery from the untouched originals in design/stationery-originals.
 * Run with: node scripts/process-stationery.mjs
 *
 * Only alpha cleanup, uniform scaling, placement and PNG compression are applied.
 */
import { statSync } from "node:fs";
import sharp from "sharp";

const source = "design/stationery-originals";
const output = "public/assets/stationery";

const SOLID = 240; // Alpha at or above this is meant to be opaque.
const FAINT = 8; // Alpha at or below this is invisible residue.

/** Makes near-opaque pixels opaque and removes everything not joined to the main object. */
async function clean(name) {
  const { data, info } = await sharp(`${source}/${name}.png`)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height } = info;

  // Largest connected region of visible pixels.
  const label = new Int32Array(width * height);
  const stack = [];
  let best = 0;
  let bestSize = 0;
  let next = 0;
  for (let start = 0; start < label.length; start++) {
    if (label[start] || data[start * 4 + 3] <= FAINT) continue;
    label[start] = ++next;
    stack.push(start);
    let size = 0;
    while (stack.length) {
      const i = stack.pop();
      size++;
      const x = i % width;
      for (const j of [x > 0 ? i - 1 : -1, x < width - 1 ? i + 1 : -1, i - width, i + width]) {
        if (j >= 0 && j < label.length && !label[j] && data[j * 4 + 3] > FAINT) {
          label[j] = next;
          stack.push(j);
        }
      }
    }
    if (size > bestSize) [best, bestSize] = [next, size];
  }

  let removed = 0;
  for (let i = 0; i < label.length; i++) {
    const a = data[i * 4 + 3];
    if (a && label[i] !== best) removed++;
    if (label[i] !== best) data.fill(0, i * 4, i * 4 + 4);
    else if (a >= SOLID) data[i * 4 + 3] = 255;
  }
  return { data, width, height, removed };
}

/** Bounds of pixels at least half opaque: [left, top, right, bottom], right and bottom exclusive. */
function bounds({ data, width, height }) {
  const box = [width, height, 0, 0];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] <= 128) continue;
      box[0] = Math.min(box[0], x);
      box[1] = Math.min(box[1], y);
      box[2] = Math.max(box[2], x + 1);
      box[3] = Math.max(box[3], y + 1);
    }
  }
  return box;
}

/** Scales the whole image uniformly so that source point `from` lands on canvas point `to`. */
async function place(image, { canvas, scale, from, to }) {
  const raw = { width: image.width, height: image.height, channels: 4 };
  const width = Math.round(image.width * scale);
  const height = Math.round(image.height * scale);
  const left = Math.round(to[0] - from[0] * scale);
  const top = Math.round(to[1] - from[1] * scale);
  const scaled = await sharp(image.data, { raw }).resize(width, height, { fit: "fill" }).png().toBuffer();

  // Keep only the part of the scaled image that falls on the canvas (the rest is empty).
  const crop = {
    left: Math.max(0, -left),
    top: Math.max(0, -top),
  };
  crop.width = Math.min(width - crop.left, canvas[0] - Math.max(0, left));
  crop.height = Math.min(height - crop.top, canvas[1] - Math.max(0, top));

  return sharp({
    create: { width: canvas[0], height: canvas[1], channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite([
      {
        input: await sharp(scaled).extract(crop).toBuffer(),
        left: Math.max(0, left),
        top: Math.max(0, top),
      },
    ])
    .png()
    .toBuffer();
}

const images = {};
for (const name of ["pen", "cap", "bottle", "seal"]) images[name] = await clean(name);

// Pen: barrel end at y = 24, nib tip at (200, 2376), axis on x = 200.
const [, penTop, , penBottom] = bounds(images.pen);
const penScale = (2376 - 24) / (penBottom - penTop);

// Cap: sized against the pen so that it covers the nib and grip section.
const CAP_TO_PEN = 0.59;
const [capLeft, , capRight, capBottom] = bounds(images.cap);

// Bottle: measured centre of the mouth opening in the original, and its lowest point.
const MOUTH = [625, 206];
const [bottleLeft, , bottleRight, bottleBottom] = bounds(images.bottle);
const bottleScale = (1152 - 240) / (bottleBottom - MOUTH[1]);

// Seal: longest side 1100, centred.
const [sealLeft, sealTop, sealRight, sealBottom] = bounds(images.seal);

const layout = {
  pen: { canvas: [400, 2400], scale: penScale, from: [410.5, penBottom], to: [200, 2376] },
  cap: {
    canvas: [400, 1200],
    scale: penScale * CAP_TO_PEN,
    from: [(capLeft + capRight) / 2, capBottom],
    to: [200, 1176],
  },
  bottle: {
    canvas: [1200, 1200],
    scale: bottleScale,
    from: [(bottleLeft + bottleRight) / 2, bottleBottom],
    to: [(bottleLeft + bottleRight) / 2 * bottleScale + (600 - MOUTH[0] * bottleScale), 1152],
  },
  seal: {
    canvas: [1200, 1200],
    scale: 1100 / Math.max(sealRight - sealLeft, sealBottom - sealTop),
    from: [(sealLeft + sealRight) / 2, (sealTop + sealBottom) / 2],
    to: [600, 600],
  },
};

for (const [name, spec] of Object.entries(layout)) {
  const placed = await place(images[name], spec);
  const file = `${output}/${name}.png`;
  await sharp(placed)
    .png({ palette: true, quality: 100, colours: 256, dither: 1, effort: 10, compressionLevel: 9 })
    .toFile(file);

  // How far the compressed file is from the uncompressed one, as seen on paper.
  const flat = (input) => sharp(input).flatten({ background: "#f6f2e9" }).raw().toBuffer();
  const [a, b] = await Promise.all([flat(placed), flat(file)]);
  let squared = 0;
  for (let i = 0; i < a.length; i++) squared += (a[i] - b[i]) ** 2;
  const psnr = 10 * Math.log10(255 ** 2 / (squared / a.length));
  const lossless = await sharp(placed).png({ compressionLevel: 9, adaptiveFiltering: true }).toBuffer();

  console.log(
    `${name}: ${spec.canvas.join("x")}, scale ${spec.scale.toFixed(4)}, residue removed ${images[name].removed} px, ` +
      `${statSync(file).size} bytes (lossless ${lossless.length}), PSNR ${psnr.toFixed(1)} dB`,
  );
}
