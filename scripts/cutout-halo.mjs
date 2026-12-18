/*
 * Removes the smooth brown halo baked into the binoculars and compass artwork.
 * The object is detailed (high local variance, strong highlights and darks); the halo is a smooth wash.
 * Build a mask from local variance, close it, fill holes, flood from the edges to find the true
 * background, then feather the edge. Exports a Buffer of RGBA for process-cinematic.mjs.
 */
import sharp from "sharp";

async function blur(arr, w, h, sigma) {
  const buf = Buffer.from(new Uint8Array(arr.map((v) => Math.max(0, Math.min(255, v * 255)))));
  const out = await sharp(buf, { raw: { width: w, height: h, channels: 1 } }).blur(sigma).extractChannel(0).raw().toBuffer();
  return Float32Array.from(out, (v) => v / 255);
}

export async function cutHalo(file, width, opts = {}) {
  const { varT = 0.0035, close = 9, open = 2.2 } = opts;
  const base = sharp(file).resize({ width, withoutEnlargement: true }).ensureAlpha();
  const { data, info } = await base.raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const n = w * h;
  const gray = new Float32Array(n);
  for (let i = 0; i < n; i++) gray[i] = (0.3 * data[i * 4] + 0.59 * data[i * 4 + 1] + 0.11 * data[i * 4 + 2]) / 255;
  const m1 = await blur(gray, w, h, 2.5);
  const sq = gray.map((v) => v * v);
  const m2 = await blur(sq, w, h, 2.5);
  const mask = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const variance = Math.max(0, m2[i] - m1[i] * m1[i]);
    const bright = gray[i] > 0.62 ? 1 : 0;
    mask[i] = variance > varT || bright ? 1 : 0;
  }
  // close: dilate then erode (blur + threshold)
  let dil = (await blur(mask, w, h, close)).map((v) => (v > 0.08 ? 1 : 0));
  // flood-fill background from the border over zeros -> everything not reached is object (fills holes)
  const bg = new Uint8Array(n);
  const stack = [];
  const push = (x, y) => { const i = y * w + x; if (!bg[i] && dil[i] === 0) { bg[i] = 1; stack.push(i); } };
  for (let x = 0; x < w; x++) { push(x, 0); push(x, h - 1); }
  for (let y = 0; y < h; y++) { push(0, y); push(w - 1, y); }
  while (stack.length) {
    const i = stack.pop(); const x = i % w, y = (i / w) | 0;
    if (x > 0) push(x - 1, y); if (x < w - 1) push(x + 1, y); if (y > 0) push(x, y - 1); if (y < h - 1) push(x, y + 1);
  }
  const filled = new Float32Array(n);
  for (let i = 0; i < n; i++) filled[i] = bg[i] ? 0 : 1;
  // erode back to the true edge, then feather
  const eroded = (await blur(filled, w, h, close)).map((v) => (v > 0.92 ? 1 : 0));
  const soft = await blur(eroded, w, h, open);
  for (let i = 0; i < n; i++) {
    const k = Math.min(1, Math.max(0, (soft[i] - 0.3) / 0.5));
    data[i * 4 + 3] = Math.round(k * 255);
  }
  return sharp(data, { raw: info });
}
