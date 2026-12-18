/*
 * Custom single-line lettering, drawn for this site: every path is the centre line a pen
 * would travel, in writing order. Not derived from a font.
 *
 * Units: baseline y = 0, x-height -50, ascender about -100, descender about +50.
 * Paths use absolute M, C and L only, so that every number pair is a point.
 */

export interface Glyph {
  /** Horizontal space the letter occupies. */
  advance: number;
  /** Strokes written at once, in order. */
  strokes: readonly string[];
  /** Dots and crossbars, written after the rest of the word, as in real handwriting. */
  marks?: readonly string[];
  /** The first stroke continues from the letter before, without lifting the pen. */
  joins?: boolean;
}

export const glyphs: Readonly<Record<string, Glyph>> = {
  A: {
    advance: 64,
    strokes: ["M2,0 C16,-28 30,-66 43,-98 C45,-68 50,-30 58,0", "M17,-34 C28,-37 40,-36 52,-36"],
  },
  H: {
    advance: 66,
    strokes: [
      "M15,-94 C15,-66 11,-30 8,0",
      "M54,-98 C52,-68 47,-32 47,0",
      "M11,-47 C24,-51 38,-49 51,-53",
    ],
  },
  I: {
    advance: 44,
    strokes: ["M8,-90 C16,-96 30,-96 42,-94", "M26,-95 C24,-66 21,-30 18,0", "M2,0 C13,2 24,-2 36,-2"],
  },
  ",": { advance: 16, strokes: ["M10,-4 C13,2 9,10 3,16"] },
  "'": { advance: 12, strokes: ["M10,-94 C9,-86 7,-80 4,-74"] },
  e: {
    advance: 34,
    joins: true,
    strokes: ["M0,-12 C10,-16 26,-27 26,-40 C26,-50 17,-52 12,-46 C5,-38 4,-18 10,-7 C16,3 27,0 34,-12"],
  },
  h: {
    advance: 46,
    joins: true,
    strokes: [
      "M0,-12 C10,-28 23,-62 23,-86 C23,-102 14,-100 12,-86 C10,-62 8,-28 7,0 C10,-22 19,-48 29,-48 C39,-48 33,-25 33,-12 C33,2 40,0 46,-12",
    ],
  },
  i: {
    advance: 24,
    joins: true,
    strokes: ["M0,-12 C6,-22 11,-36 14,-50 C12,-36 8,-18 9,-8 C11,3 18,-1 24,-12"],
    marks: ["M17,-68 L18,-71"],
  },
  j: {
    advance: 26,
    joins: true,
    strokes: ["M0,-12 C6,-22 11,-36 14,-50 C13,-22 9,18 1,36 C-7,52 -16,44 -10,32 C-2,18 14,4 26,-12"],
    marks: ["M17,-68 L18,-71"],
  },
  l: {
    advance: 28,
    joins: true,
    strokes: ["M0,-12 C12,-22 24,-60 24,-84 C24,-100 14,-102 11,-90 C7,-70 6,-28 11,-10 C15,3 22,0 28,-12"],
  },
  m: {
    advance: 64,
    joins: true,
    strokes: [
      "M0,-12 C3,-30 8,-50 13,-48 C17,-44 14,-20 11,0 C15,-24 22,-49 29,-49 C36,-48 33,-22 31,0 C35,-24 42,-49 49,-49 C57,-48 50,-24 51,-12 C51,1 58,0 64,-12",
    ],
  },
  o: {
    advance: 36,
    joins: true,
    strokes: [
      "M0,-12 C3,-30 11,-47 21,-48 C10,-46 5,-29 8,-14 C12,2 27,1 30,-18 C32,-36 27,-47 20,-47 C16,-40 24,-30 36,-34",
    ],
  },
  r: {
    advance: 34,
    joins: true,
    strokes: ["M0,-12 C5,-24 10,-40 12,-52 C14,-44 22,-45 29,-44 C27,-30 22,-14 24,-6 C26,2 30,-2 34,-12"],
  },
  s: {
    advance: 34,
    joins: true,
    strokes: ["M0,-12 C8,-22 16,-38 19,-51 C20,-36 30,-29 28,-15 C26,-2 13,3 5,-5 C14,3 27,0 34,-12"],
  },
  t: {
    advance: 28,
    joins: true,
    strokes: ["M0,-12 C7,-30 14,-58 18,-84 C15,-60 10,-30 10,-15 C10,1 20,2 28,-12"],
    marks: ["M3,-57 C11,-59 20,-59 29,-61"],
  },
  y: {
    advance: 40,
    joins: true,
    strokes: [
      "M0,-12 C3,-30 8,-50 13,-48 C17,-44 7,-18 12,-7 C18,6 30,-18 34,-50 C30,-20 27,20 18,38 C10,52 0,46 6,34 C12,22 28,8 40,-12",
    ],
  },
};

export const SPACE_ADVANCE = 34;
