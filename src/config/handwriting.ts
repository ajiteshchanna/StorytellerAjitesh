/* What the pen writes, and where everything sits on the stage, for each shape of screen. */
import type { TextLine } from "@/lib/handwriting/compose";
import type { Point } from "./stationery";

export const phrases = ["Hi, I'm Ajitesh", "A storyteller"] as const;

/** How quickly the sequence runs. The prototype pace is slow, for inspecting the engine. */
export interface Pace {
  id: "prototype" | "introduction";
  label: string;
  /** Ink laid down, in stage units per second, before the natural variation. */
  writingSpeed: number;
  /** Multiplies every pause and movement that is not writing; below 1 is quicker. */
  motion: number;
}

export const paces: Record<Pace["id"], Pace> = {
  prototype: { id: "prototype", label: "Prototype (about 25 s)", writingSpeed: 520, motion: 1 },
  introduction: { id: "introduction", label: "Introduction (6–8 s)", writingSpeed: 1650, motion: 0.26 },
};

export interface StageLayout {
  id: "landscape" | "portrait";
  width: number;
  height: number;
  lines: readonly TextLine[];
  /** Barrel end to nib tip, in stage units. Sets the size of the pen and cap. */
  penLength: number;
  /** Writing angle, in degrees clockwise from upright. */
  angle: number;
  /** Where the bottle's base and the removed cap stand. */
  bottle: Point;
  cap: Point;
  /** Nib position and angle while the pen is capped, and after writing. */
  start: Point & { angle: number };
  end: Point & { angle: number };
}

export const layouts: Record<StageLayout["id"], StageLayout> = {
  landscape: {
    id: "landscape",
    width: 1200,
    height: 800,
    lines: [
      { text: "Hi, I'm Ajitesh", x: 90, baseline: 270, scale: 0.95, phrase: 0 },
      { text: "A storyteller", x: 58, baseline: 590, scale: 1.9, phrase: 1 },
    ],
    penLength: 360,
    angle: 40,
    bottle: { x: 1050, y: 770 },
    cap: { x: 890, y: 772 },
    start: { x: 890, y: 340, angle: 40 },
    end: { x: 975, y: 430, angle: 22 },
  },
  portrait: {
    id: "portrait",
    width: 600,
    height: 900,
    lines: [
      { text: "Hi, I'm Ajitesh", x: 40, baseline: 360, scale: 0.65, phrase: 0 },
      { text: "A storyteller", x: 34, baseline: 620, scale: 1.1, phrase: 1 },
    ],
    penLength: 246,
    angle: 28,
    bottle: { x: 480, y: 890 },
    cap: { x: 340, y: 890 },
    start: { x: 455, y: 390, angle: 24 },
    end: { x: 500, y: 330, angle: 12 },
  },
};
