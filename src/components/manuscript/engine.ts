/*
 * The handwriting engine proper: it takes over the stage that the server has already drawn,
 * lays the ink strokes into it and drives the pen, cap and bottle from one paused GSAP tween.
 * Every frame is derived from the tween's progress; nothing here sets React state while
 * animating. It is a separate module, loaded after the page is shown (see HandwritingStage),
 * so that GSAP and the glyph data are not part of what the first paint waits for.
 */
import gsap from "gsap";
import type { Pace, StageLayout } from "@/config/handwriting";
import { stationery, type Point } from "@/config/stationery";
import { composeStrokes } from "@/lib/handwriting/compose";
import { buildTimeline, measure, strokeCharacter, type Frame, type Path } from "@/lib/handwriting/timeline";
import { placeAt } from "./CalibratedPen";

export interface EngineRefs {
  root: HTMLElement;
  stage: HTMLElement;
  svg: SVGSVGElement;
  pen: HTMLElement;
  barrel: HTMLElement;
  shadow: HTMLElement;
  cap: HTMLElement;
  front: SVGSVGElement;
  ripple: SVGEllipseElement;
  restShadow: SVGEllipseElement;
}

export interface Controls {
  duration: number;
  frame: () => Frame;
  play: () => void;
  reverse: () => void;
  pause: () => void;
  restart: () => void;
  seek: (progress: number) => void;
  setSpeed: (speed: number) => void;
}

export interface EngineInput {
  layout: StageLayout;
  pace: Pace;
  /** Reduced motion, or already seen: show the finished writing and do not move. */
  still: boolean;
  showPaths: boolean;
  refs: EngineRefs;
  /** Where the sequence is; kept outside so that a new engine carries on from the same place. */
  progress: { current: number };
  onProgress?: (progress: number) => void;
  onPlayingChange?: (playing: boolean) => void;
}

/** A broad nib, faked with two faint offset copies: width then varies with direction. */
const NIB_EDGE = [-0.22, 0, 0.22];
/** Ink is laid in pieces about this long, each with its own width. Stage units. */
const PIECE = 22;

const SVG_NS = "http://www.w3.org/2000/svg";

/**
 * A stroke as a fine polyline with the length so far at each point, worked out here from its
 * path data rather than asked of the browser one point at a time (which would take far longer
 * than all the rest of the start-up). Segments are about 2 stage units, so no corner shows at
 * this ink width. The strokes use only absolute M, L and C commands.
 */
interface Flat {
  x: number[];
  y: number[];
  length: number[];
}

function flatten(d: string): Flat {
  const flat: Flat = { x: [], y: [], length: [] };
  const push = (x: number, y: number) => {
    const last = flat.x.length - 1;
    flat.length.push(last < 0 ? 0 : flat.length[last]! + Math.hypot(x - flat.x[last]!, y - flat.y[last]!));
    flat.x.push(x);
    flat.y.push(y);
  };
  let cx = 0;
  let cy = 0;
  for (const chunk of d.match(/[MCL][^MCL]*/g) ?? []) {
    const n = chunk.slice(1).match(/-?\d+(\.\d+)?/g)!.map(Number);
    if (chunk[0] === "C") {
      for (let i = 0; i < n.length; i += 6) {
        const [x1, y1, x2, y2, x3, y3] = n.slice(i, i + 6) as [number, number, number, number, number, number];
        const reach = Math.hypot(x1 - cx, y1 - cy) + Math.hypot(x2 - x1, y2 - y1) + Math.hypot(x3 - x2, y3 - y2);
        const steps = Math.max(8, Math.ceil(reach / 2));
        for (let k = 1; k <= steps; k++) {
          const t = k / steps;
          const u = 1 - t;
          push(
            u * u * u * cx + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3,
            u * u * u * cy + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3,
          );
        }
        cx = x3;
        cy = y3;
      }
    } else {
      for (let i = 0; i < n.length; i += 2) {
        cx = n[i]!;
        cy = n[i + 1]!;
        if (chunk[0] === "L" || !flat.x.length) push(cx, cy);
      }
    }
  }
  return flat;
}

/** The polyline's outline between two lengths, as path data. */
function outline(flat: Flat, from: number, to: number) {
  const at = (s: number) => {
    let low = 0;
    let high = flat.length.length - 1;
    while (high - low > 1) {
      const mid = (low + high) >> 1;
      if (flat.length[mid]! <= s) low = mid;
      else high = mid;
    }
    const span = flat.length[high]! - flat.length[low]!;
    const u = span > 0 ? Math.min(1, Math.max(0, (s - flat.length[low]!) / span)) : 0;
    return { x: flat.x[low]! + (flat.x[high]! - flat.x[low]!) * u, y: flat.y[low]! + (flat.y[high]! - flat.y[low]!) * u, high };
  };
  const first = at(from);
  let d = `M${first.x.toFixed(2)} ${first.y.toFixed(2)}`;
  for (let i = first.high; i < flat.length.length && flat.length[i]! < to; i++) {
    if (flat.length[i]! > from) d += `L${flat.x[i]!.toFixed(2)} ${flat.y[i]!.toFixed(2)}`;
  }
  const last = at(to);
  return `${d}L${last.x.toFixed(2)} ${last.y.toFixed(2)}`;
}

/**
 * One short piece of a stroke: a small path of its own, so that when it grows only its own
 * few pixels are repainted. (A dash of a copy of the whole stroke would repaint the whole
 * stroke's box on every frame, which was most of the animation's cost on a phone.)
 */
interface Piece {
  from: number;
  to: number;
  element: SVGPathElement;
  /** Whether the centre copy (the one the nib is measured against). */
  centre: boolean;
  shown: number;
}

const { bottle } = stationery;

export function startEngine({ layout, pace, still, showPaths, refs, progress, onProgress, onPlayingChange }: EngineInput) {
  const box = refs.root;
  const element = refs.stage;
  const sizes = measure(layout);
  const strokes = composeStrokes(layout.lines);

  // The strokes are made here, not rendered by the server: before the ink there is nothing to see.
  const nodes: Element[] = [];
  const add = (node: Element) => {
    refs.svg.appendChild(node);
    nodes.push(node);
    return node;
  };
  if (showPaths) {
    for (const stroke of strokes) {
      const path = document.createElementNS(SVG_NS, "path");
      path.setAttribute("d", stroke.d);
      path.setAttribute("fill", "none");
      path.setAttribute("stroke", "#d6006c");
      path.setAttribute("stroke-width", "1");
      path.setAttribute("stroke-dasharray", "4 4");
      add(path);
    }
  }
  const groups: SVGGElement[] = strokes.map((stroke) => {
    const group = document.createElementNS(SVG_NS, "g");
    group.setAttribute("data-stroke", "");
    const centre = document.createElementNS(SVG_NS, "path");
    centre.setAttribute("d", stroke.d);
    centre.setAttribute("data-centre", "");
    centre.setAttribute("fill", "none");
    centre.setAttribute("stroke", "none");
    group.appendChild(centre);
    for (const edge of NIB_EDGE) {
      const host = document.createElementNS(SVG_NS, "g");
      host.setAttribute("data-pieces", `${edge}`);
      host.setAttribute("opacity", `${edge ? 0.55 : 1}`);
      if (edge) host.setAttribute("transform", `translate(${edge * stroke.width} ${-edge * stroke.width})`);
      group.appendChild(host);
    }
    add(group);
    return group as SVGGElement;
  });
  const centres = groups.map((group) => group.querySelector<SVGPathElement>("[data-centre]")!);

  const paths: Path[] = centres.map((path) => {
    const length = path.getTotalLength();
    return { length, pointAt: (distance) => path.getPointAtLength(distance) };
  });

  // The browser's length of each stroke is the one the timeline uses; ours is scaled to agree.
  const flats = strokes.map((stroke) => flatten(stroke.d));
  const ratios = flats.map((flat, i) => flat.length[flat.length.length - 1]! / paths[i]!.length);

  // Each stroke is laid as many short pieces, thicker where the pen moves slowly.
  const pieces: Piece[][] = groups.map((group, i) => {
    const { length } = paths[i]!;
    const count = Math.max(2, Math.round(length / PIECE));
    const { widthAt } = strokeCharacter(i);
    const made: Piece[] = [];
    for (let n = 0; n < count; n++) {
      const from = (length * n) / count;
      const to = (length * (n + 1)) / count;
      const base = strokes[i]!.width * widthAt((n + 0.5) / count);
      // The piece's own outline: the stroke's centre line between `from` and `to`.
      const line = outline(flats[i]!, from * ratios[i]!, to * ratios[i]!);
      for (const edge of NIB_EDGE) {
        // The copies of one edge share a group, which carries the offset and the opacity:
        // a faint copy drawn in overlapping pieces would be darker where they meet.
        const host = group.querySelector(`[data-pieces="${edge}"]`)!;
        const element = document.createElementNS(SVG_NS, "path");
        element.setAttribute("d", line);
        element.setAttribute("pathLength", `${to - from}`);
        element.setAttribute("data-from", `${from}`);
        element.setAttribute("class", "ink-stroke");
        element.setAttribute("stroke-width", `${base}`);
        element.style.visibility = "hidden";
        host.appendChild(element);
        made.push({ from, to, element, centre: edge === 0, shown: 0 });
      }
    }
    return made;
  });

  const timeline = buildTimeline(layout, strokes, paths, pace);
  const clock = { time: 0 };
  let scale = 1; // CSS pixels per stage unit
  let frame = timeline.frameAt(0);
  const written: number[] = [];

  const draw = () => {
    frame = timeline.frameAt(still ? timeline.duration : clock.time);

    frame.drawn.forEach((drawn, i) => {
      if (written[i] === drawn) return;
      written[i] = drawn;
      for (const piece of pieces[i]!) {
        const shown = Math.min(piece.to, Math.max(drawn, piece.from)) - piece.from;
        if (shown === piece.shown) continue;
        piece.shown = shown;
        const { style } = piece.element;
        // A piece with nothing in it is hidden: a round cap would still leave a dot.
        style.visibility = shown > 0 ? "visible" : "hidden";
        style.strokeDasharray = `${shown} ${piece.to - piece.from + 50}`;
      }
    });

    const px = (p: Point) => ({ x: p.x * scale, y: p.y * scale });
    const assetScale = sizes.penScale * scale;
    placeAt(refs.pen, "pen", px(frame.nib), frame.angle, assetScale);
    placeAt(refs.barrel, "pen", px(frame.nib), frame.angle, assetScale);
    refs.barrel.style.visibility = frame.cap.onPen ? "visible" : "hidden";
    placeAt(refs.cap, "cap", px(frame.cap), frame.cap.angle, assetScale);

    // The shadow meets the nib when it touches the paper, and drifts away as it lifts.
    // While writing it hugs the pen: faint, soft and almost under it.
    const under = { x: frame.nib.x + 1 + frame.lift * 0.5, y: frame.nib.y + 1.2 + frame.lift };
    // A pen lying nearly flat (past 50 degrees; writing never gets there) casts a shadow that follows its whole length.
    const flat = Math.min(1, Math.max(0, (frame.angle - 50) / 25));
    placeAt(refs.shadow, "pen", px(under), frame.angle + (6 + frame.lift * 0.15) * (1 - 0.8 * flat), assetScale);
    refs.shadow.style.opacity = `${Math.max(0.045, 0.1 - frame.lift / 500)}`;

    // The shadow where the cap stands appears only as the cap arrives there.
    const away = Math.hypot(frame.cap.x - layout.cap.x, frame.cap.y - layout.cap.y);
    refs.restShadow.style.opacity = frame.cap.onPen ? "0" : `${Math.max(0, 1 - away / 120)}`;

    refs.front.style.visibility = frame.inBottle ? "visible" : "hidden";
    const surface = sizes.bottleOrigin.y + bottle.ink.y * sizes.bottleScale;
    const wet = frame.inBottle ? Math.max(0, frame.nib.y - surface) : 0;
    refs.ripple.style.opacity = `${Math.min(0.7, wet / 20)}`;
    // The ellipse lives in bottle pixels, so convert the depth back.
    refs.ripple.setAttribute("rx", `${55 + (wet / sizes.bottleScale) * 0.4}`);
  };

  const report = () => {
    progress.current = tween.progress();
    draw();
    onProgress?.(progress.current);
  };
  const tween = gsap.to(clock, {
    time: timeline.duration,
    duration: timeline.duration,
    ease: "none",
    paused: true,
    onUpdate: report,
    onComplete: () => onPlayingChange?.(false),
    onReverseComplete: () => onPlayingChange?.(false),
  });
  // A resize or a change of layout rebuilds the tween: carry on from the same place.
  tween.progress(progress.current);

  const resize = new ResizeObserver(() => {
    if (!box.clientWidth || !box.clientHeight) return; // Hidden (display: none): nothing to size.
    scale = Math.min(box.clientWidth / layout.width, box.clientHeight / layout.height);
    element.style.width = `${layout.width * scale}px`;
    element.style.height = `${layout.height * scale}px`;
    draw();
    box.dataset.ready = "true";
  });
  resize.observe(box);

  const start = (direction: "play" | "reverse") => {
    if (still) return;
    if (direction === "play" && tween.progress() === 1) tween.progress(0);
    if (direction === "reverse" && tween.progress() === 0) tween.progress(1);
    tween[direction]();
    onPlayingChange?.(true);
  };
  const pause = () => {
    tween.pause();
    onPlayingChange?.(false);
  };

  const controls: Controls = {
    duration: timeline.duration,
    frame: () => frame,
    play: () => start("play"),
    reverse: () => start("reverse"),
    pause,
    restart: () => {
      tween.progress(0);
      start("play");
    },
    seek: (value) => {
      pause();
      tween.progress(value);
    },
    setSpeed: (speed) => tween.timeScale(speed),
  };
  report();

  const destroy = () => {
    resize.disconnect();
    tween.kill();
    nodes.forEach((node) => node.remove());
    onPlayingChange?.(false);
  };

  return { controls, destroy };
}

/** The pieces' end points, read back from the page rather than from the animation's own numbers. */
export function readInk(svg: SVGSVGElement, frame: Frame, anchor: DOMRect) {
  const groups = svg.querySelectorAll<SVGGElement>("[data-stroke]");
  let ink = 0;
  let error: number | null = null;
  groups.forEach((group, i) => {
    let end = 0;
    group.querySelectorAll<SVGPathElement>('[data-pieces="0"] > path').forEach((piece) => {
      if (piece.style.visibility === "hidden") return;
      const shown = parseFloat(piece.style.strokeDasharray);
      const from = parseFloat(piece.dataset.from!);
      end = Math.max(end, from + shown);
    });
    ink += end;
    if (frame.phase === "write" && frame.stroke === i && end > 0) {
      const centre = group.querySelector<SVGPathElement>("[data-centre]")!;
      const tip = centre.getPointAtLength(end).matrixTransform(centre.getScreenCTM()!);
      error = Math.hypot(tip.x - anchor.x, tip.y - anchor.y);
    }
  });
  return { ink, error };
}
