/*
 * Geometry of the stationery assets; see STATIONERY_SPEC.md.
 * All values are pixels in the asset's own canvas, origin at the top left, measured
 * from the files built by scripts/process-stationery.mjs. Re-measure if they change.
 *
 * The pen and cap share one scale: a pixel is the same physical size in both.
 */

export interface Point {
  x: number;
  y: number;
}

interface Asset {
  src: `/assets/stationery/${string}.png`;
  width: number;
  height: number;
}

interface Stationery {
  calibrated: boolean;
  pen: Asset & {
    /** The point that touches the paper: ink starts here, and the pen rotates about it. */
    nibTip: Point;
    barrelEnd: Point;
    /** Where the cap rim sits when the pen is capped (on the ring below the barrel). */
    capSeat: Point;
    /** Degrees clockwise from the upright source image to the writing position. */
    writingAngle: number;
  };
  /**
   * The source image is rim-down and shows its hollow opening. When capped, draw in this
   * order: pen, cap, then the pen again clipped to y <= pen.capSeat.y + openingDepth,
   * so that the barrel comes out of the opening. Turn the whole group to stand it up.
   */
  cap: Asset & { rim: Point & { width: number }; openingDepth: number };
  bottle: Asset & {
    /** Centre of the inner opening, and its width. */
    mouth: Point & { width: number };
    /** A point on the visible ink surface, where a dipped nib meets the ink. */
    ink: Point;
    base: Point;
  };
  seal: Asset & { centre: Point; size: { width: number; height: number } };
}

export const stationery: Stationery = {
  calibrated: true,
  pen: {
    src: "/assets/stationery/pen.png",
    width: 400,
    height: 2400,
    nibTip: { x: 200, y: 2376 },
    barrelEnd: { x: 200, y: 24 },
    capSeat: { x: 200, y: 1432 },
    writingAngle: 40,
  },
  cap: {
    src: "/assets/stationery/cap.png",
    width: 400,
    height: 1200,
    rim: { x: 200, y: 1176, width: 308 },
    openingDepth: 14,
  },
  bottle: {
    src: "/assets/stationery/bottle.png",
    width: 1200,
    height: 1200,
    mouth: { x: 600, y: 240, width: 410 },
    ink: { x: 600, y: 280 },
    base: { x: 601, y: 1152 },
  },
  seal: {
    src: "/assets/stationery/seal.png",
    width: 1200,
    height: 1200,
    centre: { x: 600, y: 600 },
    size: { width: 1072, height: 1100 },
  },
};
