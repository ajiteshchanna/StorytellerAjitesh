/*
 * The animation as a pure function of time: `frameAt(t)` always returns the same frame for
 * the same `t`, so playing, reversing, scrubbing and scrolling cannot drift apart.
 */
import type { Pace, StageLayout } from "@/config/handwriting";
import { stationery, type Point } from "@/config/stationery";
import type { Stroke } from "./compose";

/** A measured stroke: its length and the point a given distance along it. */
export interface Path {
  length: number;
  pointAt: (distance: number) => Point;
}

export type Phase = "rest" | "uncap" | "travel" | "dip" | "write" | "lift";

export interface Frame {
  phase: Phase;
  /** The stroke being written, if `phase` is "write". */
  stroke: number;
  /** The paper point under the nib. */
  nib: Point;
  /** Height of the nib above the paper, in stage units; zero while writing. */
  lift: number;
  angle: number;
  /** Ink laid down so far, per stroke. */
  drawn: number[];
  cap: { x: number; y: number; angle: number; onPen: boolean };
  /** True while the nib is inside the bottle, so the glass must cover it. */
  inBottle: boolean;
}

/** Sizes that follow from the layout and the calibrated assets. */
export function measure(layout: StageLayout) {
  const { pen, bottle } = stationery;
  const penScale = layout.penLength / (pen.nibTip.y - pen.barrelEnd.y);
  // A 6.5 cm bottle beside a 12.5 cm pen.
  const bottleScale = (0.52 * layout.penLength) / (bottle.base.y - 142);
  const bottleOrigin = {
    x: layout.bottle.x - bottle.base.x * bottleScale,
    y: layout.bottle.y - bottle.base.y * bottleScale,
  };
  const mouth = {
    x: bottleOrigin.x + bottle.mouth.x * bottleScale,
    y: bottleOrigin.y + bottle.mouth.y * bottleScale,
  };
  return { penScale, bottleScale, bottleOrigin, mouth };
}

const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const mix = (a: number, b: number, u: number) => a + (b - a) * u;
const ease = (u: number) => u * u * (3 - 2 * u);

/** A fixed pseudo-random number from 0 to 1 for a stroke, so that every run writes alike. */
const rand = (index: number, salt: number) => {
  const x = Math.sin((index + 1) * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/**
 * How one stroke is written. `along(u)` turns the fraction of the stroke's time into the
 * fraction of its length: the pen eases in and out and speeds up and slows down a little in
 * between, but never stops or goes back, and ends exactly on the end of the stroke. It
 * depends on nothing but the stroke's number, so reversing retraces the same frames.
 */
export function strokeCharacter(index: number) {
  const wobble = 0.12 + 0.16 * rand(index, 1);
  const beats = rand(index, 2) > 0.5 ? 2 : 1;
  const rate = 0.92 + 0.16 * rand(index, 3);
  const eased = (u: number) => mix(u, ease(u), 0.35);
  const along = (u: number) => {
    const b = eased(u);
    return b + (wobble * Math.sin(2 * Math.PI * beats * b)) / (2 * Math.PI * beats);
  };

  /** Ink is laid thicker where the pen moves slowly, as it does with a real nib. */
  const widthAt = (fraction: number) => {
    let low = 0;
    let high = 1;
    for (let i = 0; i < 24; i++) {
      const mid = (low + high) / 2;
      if (along(mid) < fraction) low = mid;
      else high = mid;
    }
    const h = 0.01;
    const u = clamp((low + high) / 2, h, 1 - h);
    const speed = (along(u + h) - along(u - h)) / (2 * h);
    return clamp(Math.pow(speed, -0.3), 0.86, 1.2);
  };
  return { along, rate, widthAt };
}

export function buildTimeline(
  layout: StageLayout,
  strokes: readonly Stroke[],
  paths: readonly Path[],
  pace: Pace,
) {
  const { penScale, bottleScale, mouth } = measure(layout);
  const { pen, cap } = stationery;

  const above = { x: mouth.x, y: mouth.y - 190 * bottleScale };
  const inside = { x: mouth.x, y: mouth.y + 135 * bottleScale };
  const DIP_ANGLE = 18;
  const REST_HEIGHT = 7;

  /** A slight roll of the wrist. It depends only on position, so it cannot jump. */
  const writingAngle = (p: Point) =>
    layout.angle + 2.6 * Math.sin(p.x / 47) + 1.8 * Math.sin(p.y / 29);

  /** Where the cap sits on a pen held at `nib` and `angle`, slid `off` pen pixels forward. */
  const capOnPen = (nib: Point, angle: number, off: number) => {
    const r = (angle * Math.PI) / 180;
    const along = (pen.capSeat.y + off - pen.nibTip.y) * penScale;
    return { x: nib.x - Math.sin(r) * along, y: nib.y + Math.cos(r) * along, angle: angle + 180 };
  };
  const CAP_TRAVEL = pen.nibTip.y - pen.capSeat.y + cap.openingDepth + 90;
  const capOff = capOnPen(layout.start, layout.start.angle, CAP_TRAVEL);
  const capDown = { x: layout.cap.x, y: layout.cap.y, angle: 360 };

  type State = Omit<Frame, "drawn">;
  type Segment = { at: number; duration: number; state: (u: number) => State; stroke: number };
  const segments: Segment[] = [];
  let total = 0;
  const characters = strokes.map((_, i) => strokeCharacter(i));
  const add = (seconds: number, state: Segment["state"], stroke = -1) => {
    // Writing keeps its own time; everything else is scaled by the pace.
    const duration = stroke >= 0 ? seconds : seconds * pace.motion;
    segments.push({ at: total, duration, state, stroke });
    total += duration;
  };

  const still = (nib: Point, angle: number, extra: Partial<State> = {}): State => ({
    phase: "rest",
    stroke: -1,
    nib,
    angle,
    lift: 0,
    cap: { ...capDown, onPen: false },
    inBottle: false,
    ...extra,
  });
  const capped = () => ({ ...capOnPen(layout.start, layout.start.angle, 0), onPen: true });

  let here: Point = layout.start;
  let hereAngle = layout.start.angle;

  /** Moves through the air. `height` bows the path upwards, away from the paper. */
  const travel = (to: Point, toAngle: number, height: number, phase: Phase = "travel", settle = 0) => {
    const from = here;
    const fromAngle = hereAngle;
    const distance = Math.hypot(to.x - from.x, to.y - from.y);
    add(clamp(0.1 + distance / 900, 0.1, 0.9), (u) => {
      const e = ease(u);
      const bow = height * Math.sin(Math.PI * u);
      // `settle` is the height a pen that is put down still keeps over the paper (see the end of the sequence).
      return still(
        { x: mix(from.x, to.x, e), y: mix(from.y, to.y, e) - bow },
        mix(fromAngle, toAngle, e),
        { phase, lift: bow + settle * e },
      );
    });
    here = to;
    hereAngle = toAngle;
  };

  const dip = () => {
    travel(above, DIP_ANGLE, 30);
    const down = (u: number) => ({ x: inside.x, y: mix(above.y, inside.y, ease(u)) });
    const inBottle = { phase: "dip" as const, inBottle: true };
    add(0.4, (u) => still(down(u), DIP_ANGLE, inBottle));
    add(0.35, () => still(inside, DIP_ANGLE, inBottle));
    add(0.4, (u) => still(down(1 - u), DIP_ANGLE, inBottle));
    here = above;
  };

  // Capped, then the cap slides off and is stood beside the bottle.
  add(0.5, () => still(layout.start, layout.start.angle, { cap: capped() }));
  add(0.6, (u) =>
    still(layout.start, layout.start.angle, {
      phase: "uncap",
      cap: { ...capOnPen(layout.start, layout.start.angle, CAP_TRAVEL * ease(u)), onPen: true },
    }),
  );
  add(0.7, (u) => {
    const e = ease(u);
    return still(layout.start, layout.start.angle, {
      phase: "uncap",
      cap: {
        x: mix(capOff.x, capDown.x, e),
        y: mix(capOff.y, capDown.y, e),
        angle: mix(capOff.angle, capDown.angle, e),
        onPen: false,
      },
    });
  });

  let phrase = -1;
  strokes.forEach((stroke, index) => {
    const path = paths[index]!;
    const first = path.pointAt(0);
    const newPhrase = stroke.phrase !== phrase;
    if (newPhrase) {
      dip(); // Fresh ink for every phrase.
      phrase = stroke.phrase;
    }
    const gap = Math.hypot(first.x - here.x, first.y - here.y);
    travel(first, writingAngle(first), newPhrase ? 40 : clamp(gap * 0.2, 6, 30), newPhrase ? "travel" : "lift");

    const { along, rate } = characters[index]!;
    add(
      Math.max(0.05, path.length / (pace.writingSpeed * rate)),
      (u) => {
        const nib = path.pointAt(path.length * along(u));
        return still(nib, writingAngle(nib), { phase: "write", stroke: index });
      },
      index,
    );
    here = path.pointAt(path.length);
    hereAngle = writingAngle(here);
  });

  // The pen is laid down on the paper, not stood on its nib: a pen lying flat is its own thickness above the surface.
  travel(layout.end, layout.end.angle, 40, "travel", REST_HEIGHT);
  add(0.4, () => still(layout.end, layout.end.angle, { lift: REST_HEIGHT }));

  function frameAt(time: number): Frame {
    const t = clamp(time, 0, total);
    const drawn = paths.map(() => 0);
    let current = segments[0]!;
    for (const segment of segments) {
      if (segment.at > t) break;
      current = segment;
      if (segment.stroke >= 0) {
        const u = clamp((t - segment.at) / segment.duration);
        drawn[segment.stroke] = paths[segment.stroke]!.length * characters[segment.stroke]!.along(u);
      }
    }
    return { ...current.state(clamp((t - current.at) / current.duration)), drawn };
  }

  return { duration: total, frameAt };
}
