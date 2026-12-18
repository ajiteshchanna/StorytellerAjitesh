/* Turns lines of text into positioned pen strokes, in the order they are written. */
import { glyphs, SPACE_ADVANCE } from "./glyphs";

export interface TextLine {
  text: string;
  /** Left end of the baseline, in stage units. */
  x: number;
  baseline: number;
  /** Stage units per glyph unit. */
  scale: number;
  /** Lines with the same number belong to one phrase. */
  phrase: number;
}

export interface Stroke {
  id: string;
  d: string;
  phrase: number;
  width: number;
}

type Point = [number, number];
/** One path command and its points. */
type Command = { op: "M" | "C" | "L"; points: Point[] };

const SLANT = 0.2;
const TRACKING = 2;

function parse(d: string): Command[] {
  return (d.match(/[MCL][^MCL]*/g) ?? []).map((chunk) => {
    const n = chunk.slice(1).match(/-?\d+(\.\d+)?/g)!.map(Number);
    const points: Point[] = [];
    for (let i = 0; i < n.length; i += 2) points.push([n[i]!, n[i + 1]!]);
    return { op: chunk[0] as Command["op"], points };
  });
}

const serialise = (commands: Command[]) =>
  commands
    .map(({ op, points }) => op + points.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(" "))
    .join(" ");

/** Continues `run` into `next`, replacing its starting move with a short connecting curve. */
function join(run: Command[], next: Command[]) {
  const [start, ...rest] = next;
  const end = run.at(-1)!.points.at(-1)!;
  const to = start!.points[0]!;
  if (Math.hypot(to[0] - end[0], to[1] - end[1]) > 0.5) {
    run.push({ op: "C", points: [[end[0] + 3, end[1] + 2], [to[0] - 2, to[1] + 4], to] });
  }
  run.push(...rest);
}

export function composeStrokes(lines: readonly TextLine[]): Stroke[] {
  const strokes: Stroke[] = [];

  lines.forEach((line, lineIndex) => {
    // Glyph units to stage units, with a forward slant. Béziers survive this exactly.
    const place = (commands: Command[], offset: number): Command[] =>
      commands.map(({ op, points }) => ({
        op,
        points: points.map(([x, y]) => [
          line.x + (x + offset - y * SLANT) * line.scale,
          line.baseline + y * line.scale,
        ]),
      }));
    const push = (commands: Command[]) =>
      strokes.push({
        id: `l${lineIndex}s${strokes.length}`,
        d: serialise(commands),
        phrase: line.phrase,
        // Larger writing gets thicker, but not in proportion: it would look like a marker.
        width: 3.4 * Math.pow(line.scale, 0.6),
      });

    let cursor = 0;
    for (const word of line.text.split(" ")) {
      let run: Command[] | null = null;
      const marks: Command[][] = [];
      const flush = () => {
        if (run) push(run);
        run = null;
      };

      for (const character of word) {
        const glyph = glyphs[character];
        if (!glyph) throw new Error(`No handwriting path for "${character}"`);
        const [first, ...others] = glyph.strokes.map((d) => place(parse(d), cursor));
        if (glyph.joins && run) join(run, first!);
        else {
          flush();
          run = first!;
        }
        if (others.length || !glyph.joins) {
          flush();
          others.forEach(push);
        }
        marks.push(...(glyph.marks ?? []).map((d) => place(parse(d), cursor)));
        cursor += glyph.advance + (glyph.joins ? 0 : TRACKING);
      }
      flush();
      marks.forEach(push);
      cursor += SPACE_ADVANCE;
    }
  });

  return strokes;
}
