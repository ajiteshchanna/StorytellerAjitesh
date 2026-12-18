/*
 * Where the stationery stands before anything moves (the pen capped, the bottle beside it).
 * It is plain arithmetic on the layout, so the server can draw it: the first paint shows the
 * same picture that the engine starts from, and nothing jumps when the engine takes over.
 */
import type { StageLayout } from "@/config/handwriting";
import { stationery, type Point } from "@/config/stationery";
import { anchors } from "@/components/manuscript/CalibratedPen";
import { measure } from "./timeline";

export interface Placement {
  /** Left and top of the part's box, and its size, in stage units. */
  x: number;
  y: number;
  width: number;
  height: number;
  angle: number;
}

/** Mirrors `placeAt`: the part's anchor on `at`, turned about the anchor. */
function place(part: "pen" | "cap", at: Point, angle: number, scale: number): Placement {
  const asset = stationery[part];
  const width = asset.width * scale;
  const height = asset.height * scale;
  return { x: at.x - width * anchors[part].x, y: at.y - height * anchors[part].y, width, height, angle };
}

export function startPose(layout: StageLayout) {
  const { penScale } = measure(layout);
  const { pen } = stationery;
  const { start } = layout;
  const r = (start.angle * Math.PI) / 180;
  const along = (pen.capSeat.y - pen.nibTip.y) * penScale;
  const cap = { x: start.x - Math.sin(r) * along, y: start.y + Math.cos(r) * along };
  return {
    pen: place("pen", start, start.angle, penScale),
    cap: place("cap", cap, start.angle + 180, penScale),
    // The shadow lies 1 unit across and 1.2 down, and is turned a little further (see the engine).
    shadow: place("pen", { x: start.x + 1, y: start.y + 1.2 }, start.angle + 6, penScale),
  };
}
