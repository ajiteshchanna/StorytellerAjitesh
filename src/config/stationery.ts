/*
 * Geometry of the stationery assets; see STATIONERY_SPEC.md.
 * All points are pixels in the asset's own canvas, origin at the top left.
 * These are the target positions. Measure the delivered files, correct the
 * numbers here, then set `calibrated` to true.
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
    /** Where the cap rim sits when the pen is capped. */
    capSeat: Point;
    /** Degrees clockwise from the upright source image to the writing position. */
    writingAngle: number;
  };
  cap: Asset & { rim: Point };
  bottle: Asset & {
    /** Centre of the opening, and its visible width. */
    mouth: Point & { width: number };
    base: Point;
  };
  seal: Asset & { centre: Point };
}

export const stationery: Stationery = {
  calibrated: false,
  pen: {
    src: "/assets/stationery/pen.png",
    width: 400,
    height: 2400,
    nibTip: { x: 200, y: 2376 },
    capSeat: { x: 200, y: 1700 },
    writingAngle: 40,
  },
  cap: {
    src: "/assets/stationery/cap.png",
    width: 400,
    height: 1200,
    rim: { x: 200, y: 1176 },
  },
  bottle: {
    src: "/assets/stationery/bottle.png",
    width: 1200,
    height: 1200,
    mouth: { x: 600, y: 240, width: 360 },
    base: { x: 600, y: 1152 },
  },
  seal: {
    src: "/assets/stationery/seal.png",
    width: 1200,
    height: 1200,
    centre: { x: 600, y: 600 },
  },
};
