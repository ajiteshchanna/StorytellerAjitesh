"use client";

/*
 * The handwriting engine: strokes, bottle, pen and cap on one stage. A paused GSAP tween is
 * the only clock, and every frame is derived from its progress. Nothing here sets React
 * state while animating.
 */
import { useImperativeHandle, useLayoutEffect, useMemo, useRef } from "react";
import gsap from "gsap";
import { phrases, type Pace, type StageLayout } from "@/config/handwriting";
import { stationery, type Point } from "@/config/stationery";
import { composeStrokes } from "@/lib/handwriting/compose";
import { buildTimeline, measure, strokeCharacter, type Frame, type Path } from "@/lib/handwriting/timeline";
import { anchors, CalibratedCap, CalibratedPen, placeAt } from "./CalibratedPen";

export interface StageHandle {
  play: () => void;
  reverse: () => void;
  pause: () => void;
  restart: () => void;
  seek: (progress: number) => void;
  setSpeed: (speed: number) => void;
  duration: () => number;
  /** Reads the rendered page: how far is the nib from the end of the visible ink? */
  inspect: () => Inspection;
}

export interface Inspection {
  progress: number;
  phase: Frame["phase"];
  stroke: number;
  /** Nib anchor on screen, in CSS pixels, relative to the stage. */
  nib: Point;
  /** Distance from the nib anchor to the ink's leading end; only while writing. */
  error: number | null;
  /** Total length of visible ink, in stage units. */
  ink: number;
}

interface Props {
  ref?: React.Ref<StageHandle>;
  layout: StageLayout;
  pace: Pace;
  /** Reduced motion: show the finished writing and do not move. */
  still?: boolean;
  showAnchor?: boolean;
  showPaths?: boolean;
  onProgress?: (progress: number) => void;
  onPlayingChange?: (playing: boolean) => void;
}

/** A broad nib, faked with two faint offset copies: width then varies with direction. */
const NIB_EDGE = [-0.22, 0, 0.22];
/** Ink is laid in pieces about this long, each with its own width. Stage units. */
const PIECE = 22;

const SVG_NS = "http://www.w3.org/2000/svg";

/** One short piece of a stroke, drawn as a dash of a copy of the whole path. */
interface Piece {
  from: number;
  to: number;
  element: SVGPathElement;
  /** Whether the centre copy (the one the nib is measured against). */
  centre: boolean;
  shown: number;
}

const { bottle } = stationery;

export function HandwritingStage({
  ref,
  layout,
  pace,
  still = false,
  showAnchor = false,
  showPaths = false,
  onProgress,
  onPlayingChange,
}: Props) {
  const strokes = useMemo(() => composeStrokes(layout.lines), [layout]);
  const sizes = useMemo(() => measure(layout), [layout]);

  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const pen = useRef<HTMLDivElement>(null);
  const barrel = useRef<HTMLDivElement>(null);
  const shadow = useRef<HTMLDivElement>(null);
  const cap = useRef<HTMLDivElement>(null);
  const nibAnchor = useRef<HTMLSpanElement>(null);
  const front = useRef<SVGSVGElement>(null);
  const ripple = useRef<SVGEllipseElement>(null);
  const restShadow = useRef<SVGEllipseElement>(null);

  const progress = useRef(0);
  const controls = useRef<Omit<StageHandle, "inspect" | "duration"> & { duration: number; frame: () => Frame }>(
    null,
  );

  // A plain effect rather than useGSAP: reverting a tween would rewind it, and so lose the
  // reader's place whenever the layout changes. Killing it leaves the progress alone.
  useLayoutEffect(
    () => {
      const box = root.current!;
      const element = stage.current!;
      const groups = Array.from(svg.current!.querySelectorAll<SVGGElement>("[data-stroke]"));
      const centres = groups.map((group) => group.querySelector<SVGPathElement>("[data-centre]")!);
      const paths: Path[] = centres.map((path) => {
        const length = path.getTotalLength();
        return { length, pointAt: (distance) => path.getPointAtLength(distance) };
      });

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
          for (const edge of NIB_EDGE) {
            // The copies of one edge share a group, which carries the offset and the opacity:
            // a faint copy drawn in overlapping pieces would be darker where they meet.
            const host = group.querySelector(`[data-pieces="${edge}"]`)!;
            const element = document.createElementNS(SVG_NS, "path");
            element.setAttribute("d", strokes[i]!.d);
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
          const gap = paths[i]!.length + 50;
          for (const piece of pieces[i]!) {
            const shown = Math.min(piece.to, Math.max(drawn, piece.from)) - piece.from;
            if (shown === piece.shown) continue;
            piece.shown = shown;
            const { style } = piece.element;
            // A piece with nothing in it is hidden: a round cap would still leave a dot.
            style.visibility = shown > 0 ? "visible" : "hidden";
            style.strokeDasharray = `${shown} ${gap}`;
            style.strokeDashoffset = `${-piece.from}`;
          }
        });

        const px = (p: Point) => ({ x: p.x * scale, y: p.y * scale });
        const assetScale = sizes.penScale * scale;
        placeAt(pen.current!, "pen", px(frame.nib), frame.angle, assetScale);
        placeAt(barrel.current!, "pen", px(frame.nib), frame.angle, assetScale);
        barrel.current!.style.visibility = frame.cap.onPen ? "visible" : "hidden";
        placeAt(cap.current!, "cap", px(frame.cap), frame.cap.angle, assetScale);

        // The shadow meets the nib when it touches the paper, and drifts away as it lifts.
        // While writing it hugs the pen: faint, soft and almost under it.
        const under = { x: frame.nib.x + 1 + frame.lift * 0.5, y: frame.nib.y + 1.2 + frame.lift };
        placeAt(shadow.current!, "pen", px(under), frame.angle + 6 + frame.lift * 0.15, assetScale);
        shadow.current!.style.opacity = `${Math.max(0.045, 0.1 - frame.lift / 500)}`;

        // The shadow where the cap stands appears only as the cap arrives there.
        const away = Math.hypot(frame.cap.x - layout.cap.x, frame.cap.y - layout.cap.y);
        restShadow.current!.style.opacity = frame.cap.onPen ? "0" : `${Math.max(0, 1 - away / 120)}`;

        front.current!.style.visibility = frame.inBottle ? "visible" : "hidden";
        const surface = sizes.bottleOrigin.y + bottle.ink.y * sizes.bottleScale;
        const wet = frame.inBottle ? Math.max(0, frame.nib.y - surface) : 0;
        ripple.current!.style.opacity = `${Math.min(0.7, wet / 20)}`;
        // The ellipse lives in bottle pixels, so convert the depth back.
        ripple.current!.setAttribute("rx", `${55 + (wet / sizes.bottleScale) * 0.4}`);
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

      controls.current = {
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

      return () => {
        resize.disconnect();
        tween.kill();
        pieces.flat().forEach((piece) => piece.element.remove());
        controls.current = null;
        onPlayingChange?.(false);
      };
    },
    [layout, pace, still, strokes, sizes, onProgress, onPlayingChange],
  );

  useImperativeHandle(
    ref,
    () => ({
      play: () => controls.current?.play(),
      reverse: () => controls.current?.reverse(),
      pause: () => controls.current?.pause(),
      restart: () => controls.current?.restart(),
      seek: (value) => controls.current?.seek(value),
      setSpeed: (speed) => controls.current?.setSpeed(speed),
      duration: () => controls.current?.duration ?? 0,
      inspect: () => {
        const frame = controls.current!.frame();
        const origin = stage.current!.getBoundingClientRect();
        const anchor = nibAnchor.current!.getBoundingClientRect();
        const nib = { x: anchor.x - origin.x, y: anchor.y - origin.y };
        const groups = svg.current!.querySelectorAll<SVGGElement>("[data-stroke]");

        // Read back from the rendered pieces, not from the animation's own numbers.
        let ink = 0;
        let error: number | null = null;
        groups.forEach((group, i) => {
          let end = 0;
          group.querySelectorAll<SVGPathElement>('[data-pieces="0"] > path').forEach((piece) => {
            if (piece.style.visibility === "hidden") return;
            const shown = parseFloat(piece.style.strokeDasharray);
            const from = -parseFloat(piece.style.strokeDashoffset);
            end = Math.max(end, from + shown);
          });
          ink += end;
          if (frame.phase === "write" && frame.stroke === i && end > 0) {
            const centre = group.querySelector<SVGPathElement>("[data-centre]")!;
            const tip = centre.getPointAtLength(end).matrixTransform(centre.getScreenCTM()!);
            error = Math.hypot(tip.x - anchor.x, tip.y - anchor.y);
          }
        });
        return { progress: progress.current, phase: frame.phase, stroke: frame.stroke, nib, error, ink };
      },
    }),
    [],
  );

  const { mouth } = bottle;
  const view = `0 0 ${layout.width} ${layout.height}`;
  const bottleImage = (
    <image href={bottle.src} width={bottle.width} height={bottle.height} />
  );
  const bottleTransform = `translate(${sizes.bottleOrigin.x} ${sizes.bottleOrigin.y}) scale(${sizes.bottleScale})`;
  const capShadow = stationery.cap.rim.width * sizes.penScale;

  return (
    <div ref={root} className="group relative flex h-full w-full items-center justify-center">
      {/* Read by screen readers, and shown as it is if the animation cannot start. */}
      <div className="absolute text-center font-serif text-4xl text-ink group-data-ready:sr-only">
        {phrases.map((phrase) => (
          <p key={phrase}>{phrase}</p>
        ))}
      </div>

      <div ref={stage} className="invisible relative shrink-0 group-data-ready:visible">
        <svg ref={svg} viewBox={view} className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
          <defs>
            <radialGradient id="contact-shadow">
              <stop offset="0%" stopColor="#3c301c" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#3c301c" stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx={layout.bottle.x} cy={layout.bottle.y - 2} rx={560 * sizes.bottleScale} ry={60 * sizes.bottleScale} fill="url(#contact-shadow)" />
          <ellipse ref={restShadow} cx={layout.cap.x} cy={layout.cap.y - 2} rx={capShadow} ry={capShadow * 0.18} fill="url(#contact-shadow)" />
          <g transform={bottleTransform}>
            {bottleImage}
            <ellipse ref={ripple} cx={bottle.ink.x + 20} cy={bottle.ink.y + 26} rx={40} ry={11} fill="none" stroke="#8f9be0" strokeWidth={4} opacity={0} />
          </g>

          {showPaths &&
            strokes.map((stroke) => (
              <path key={stroke.id} d={stroke.d} fill="none" stroke="#d6006c" strokeWidth={1} strokeDasharray="4 4" />
            ))}

          {strokes.map((stroke) => (
            <g key={`${layout.id}-${stroke.id}`} data-stroke>
              {/* Measured, never drawn; the ink pieces are added to the empty group beside it. */}
              <path d={stroke.d} data-centre fill="none" stroke="none" />
              {NIB_EDGE.map((edge) => (
                <g
                  key={edge}
                  data-pieces={edge}
                  opacity={edge ? 0.55 : 1}
                  transform={edge ? `translate(${edge * stroke.width} ${-edge * stroke.width})` : undefined}
                />
              ))}
            </g>
          ))}
        </svg>

        <CalibratedPen ref={shadow} style={{ filter: "brightness(0) blur(7px)" }} />
        <CalibratedPen ref={pen}>
          <span
            ref={nibAnchor}
            data-nib-anchor
            className="absolute block h-0 w-0"
            style={{ left: `${anchors.pen.x * 100}%`, top: `${anchors.pen.y * 100}%` }}
          >
            {showAnchor && (
              <span className="absolute -left-2 -top-2 block h-4 w-4 rounded-full border border-[#d6006c] bg-[radial-gradient(#d6006c_2px,transparent_2px)]" />
            )}
          </span>
        </CalibratedPen>
        <CalibratedCap ref={cap} />
        {/* The barrel again, over the cap, so that it comes out of the cap's opening. */}
        <CalibratedPen
          ref={barrel}
          style={{
            clipPath: `inset(0 0 ${100 - ((stationery.pen.capSeat.y + stationery.cap.openingDepth) / stationery.pen.height) * 100}% 0)`,
          }}
        />

        {/* The front of the bottle, over the nib while it is dipped. */}
        <svg ref={front} viewBox={view} className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden="true" style={{ visibility: "hidden" }}>
          <g transform={bottleTransform}>
            <clipPath id="bottle-front">
              <path
                d={`M0,${mouth.y} H${mouth.x - mouth.width / 2} A${mouth.width / 2},75 0 0 0 ${mouth.x + mouth.width / 2},${mouth.y} H${bottle.width} V${bottle.height} H0 Z`}
              />
            </clipPath>
            <g clipPath="url(#bottle-front)">{bottleImage}</g>
          </g>
        </svg>
      </div>
    </div>
  );
}
