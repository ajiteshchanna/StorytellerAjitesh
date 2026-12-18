"use client";

/*
 * The handwriting stage: strokes, bottle, pen and cap on one stage.
 *
 * What the reader sees before anything has loaded is drawn by the server: the capped pen and
 * the bottle, placed with container units so that they sit where the animation begins at any
 * size. The engine (GSAP, the glyph data, the timeline) is a separate module, imported after
 * the page is up; it takes over these same elements. Nothing here sets React state while
 * animating.
 */
import { useId, useImperativeHandle, useEffect, useRef, type CSSProperties } from "react";
import { phrases, type Pace, type StageLayout } from "@/config/handwriting";
import { stationery, type Point } from "@/config/stationery";
import { measure, type Frame } from "@/lib/handwriting/timeline";
import { startPose, type Placement } from "@/lib/handwriting/pose";
import { anchors, CalibratedCap, CalibratedPen } from "./CalibratedPen";
import type { Controls, EngineRefs } from "./engine";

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
  /** Reduced motion, or already seen: show the finished writing and do not move. */
  still?: boolean;
  /** Whether the engine runs here. A stage that is not shown stays as the server drew it. */
  active?: boolean;
  /** Where the sequence is. Pass one ref to two stages to carry on across a change of shape. */
  progress?: { current: number };
  showAnchor?: boolean;
  showPaths?: boolean;
  onProgress?: (progress: number) => void;
  onPlayingChange?: (playing: boolean) => void;
}

const { bottle } = stationery;

export function HandwritingStage({
  ref,
  layout,
  pace,
  still = false,
  active = true,
  progress: sharedProgress,
  showAnchor = false,
  showPaths = false,
  onProgress,
  onPlayingChange,
}: Props) {
  const sizes = measure(layout);
  const pose = startPose(layout);
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");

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

  const ownProgress = useRef(0);
  const progress = sharedProgress ?? ownProgress;
  const controls = useRef<Controls | null>(null);
  const readInk = useRef<typeof import("./engine").readInk | null>(null);
  // What was asked of the stage before the engine was there: done as soon as it is.
  const waiting = useRef<Array<(controls: Controls) => void>>([]);

  // Keep the latest callbacks without restarting the engine whenever a parent re-renders.
  const callbacks = useRef({ onProgress, onPlayingChange });
  useEffect(() => {
    callbacks.current = { onProgress, onPlayingChange };
  });

  useEffect(() => {
    if (!active) return;
    const box = root.current!;
    // A different layout means a differently shaped stage: stay hidden until it is sized.
    if (box.dataset.layout && box.dataset.layout !== layout.id) delete box.dataset.ready;
    box.dataset.layout = layout.id;

    let cancelled = false;
    let destroy: (() => void) | undefined;
    import("./engine").then((engine) => {
      if (cancelled) return;
      const started = engine.startEngine({
        layout,
        pace,
        still,
        showPaths,
        refs: {
          root: box,
          stage: stage.current!,
          svg: svg.current!,
          pen: pen.current!,
          barrel: barrel.current!,
          shadow: shadow.current!,
          cap: cap.current!,
          front: front.current!,
          ripple: ripple.current!,
          restShadow: restShadow.current!,
        } satisfies EngineRefs,
        progress,
        onProgress: (value) => callbacks.current.onProgress?.(value),
        onPlayingChange: (playing) => callbacks.current.onPlayingChange?.(playing),
      });
      readInk.current = engine.readInk;
      controls.current = started.controls;
      destroy = started.destroy;
      const queued = waiting.current;
      waiting.current = [];
      queued.forEach((run) => run(started.controls));
    });
    return () => {
      cancelled = true;
      destroy?.();
      controls.current = null;
    };
  }, [active, layout, pace, still, showPaths, progress]);

  // A request made before the engine has loaded waits for it, in order.
  const ask = (run: (controls: Controls) => void) => {
    if (controls.current) run(controls.current);
    else waiting.current.push(run);
  };

  useImperativeHandle(
    ref,
    () => ({
      play: () => ask((c) => c.play()),
      reverse: () => ask((c) => c.reverse()),
      pause: () => ask((c) => c.pause()),
      restart: () => ask((c) => c.restart()),
      seek: (value) => ask((c) => c.seek(value)),
      setSpeed: (speed) => ask((c) => c.setSpeed(speed)),
      duration: () => controls.current?.duration ?? 0,
      inspect: () => {
        const frame = controls.current!.frame();
        const origin = stage.current!.getBoundingClientRect();
        const anchor = nibAnchor.current!.getBoundingClientRect();
        const nib = { x: anchor.x - origin.x, y: anchor.y - origin.y };
        const { ink, error } = readInk.current!(svg.current!, frame, anchor);
        return { progress: progress.current, phase: frame.phase, stroke: frame.stroke, nib, error, ink };
      },
    }),
    [progress],
  );

  const { mouth } = bottle;
  const view = `0 0 ${layout.width} ${layout.height}`;
  const bottleImage = (
    /* Shown at about a hundred pixels: served resized, not as the 1200 px original. */
    <image href={`/_next/image?url=${encodeURIComponent(bottle.src)}&w=384&q=92`} width={bottle.width} height={bottle.height} />
  );
  const bottleTransform = `translate(${sizes.bottleOrigin.x} ${sizes.bottleOrigin.y}) scale(${sizes.bottleScale})`;
  const capShadow = stationery.cap.rim.width * sizes.penScale;
  const shadowId = `contact-shadow-${uid}`;
  const frontId = `bottle-front-${uid}`;

  /** One stage unit, as a share of the stage's width (the stage is a size container). */
  const unit = (value: number) => `${((value / layout.width) * 100).toFixed(4)}cqw`;
  const place = (at: Placement): CSSProperties => ({
    width: unit(at.width),
    height: unit(at.height),
    transform: `translate3d(${unit(at.x)}, ${unit(at.y)}, 0) rotate(${at.angle}deg)`,
  });

  return (
    <div
      ref={root}
      data-stage
      data-layout={layout.id}
      className="group relative flex h-full w-full items-center justify-center"
    >
      {/* Read by screen readers; shown as it is when there is no script (see the page's noscript style). */}
      <div className="hero-fallback sr-only text-center font-serif text-4xl text-ink">
        {phrases.map((phrase) => (
          <p key={phrase}>{phrase}</p>
        ))}
      </div>

      <div
        ref={stage}
        className="relative shrink-0"
        style={{ width: "100%", aspectRatio: `${layout.width} / ${layout.height}`, containerType: "inline-size" }}
      >
        <svg ref={svg} viewBox={view} className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
          <defs>
            <radialGradient id={shadowId}>
              <stop offset="0%" stopColor="#3c301c" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#3c301c" stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx={layout.bottle.x} cy={layout.bottle.y - 2} rx={560 * sizes.bottleScale} ry={60 * sizes.bottleScale} fill={`url(#${shadowId})`} />
          <ellipse ref={restShadow} cx={layout.cap.x} cy={layout.cap.y - 2} rx={capShadow} ry={capShadow * 0.18} fill={`url(#${shadowId})`} opacity={0} />
          <g transform={bottleTransform}>
            {bottleImage}
            <ellipse ref={ripple} cx={bottle.ink.x + 20} cy={bottle.ink.y + 26} rx={40} ry={11} fill="none" stroke="#8f9be0" strokeWidth={4} opacity={0} />
          </g>
          {/* The strokes are added here by the engine. */}
        </svg>

        <CalibratedPen ref={shadow} style={{ filter: "brightness(0) blur(7px)", opacity: 0.1, ...place(pose.shadow) }} />
        <CalibratedPen ref={pen} style={place(pose.pen)}>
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
        <CalibratedCap ref={cap} style={place(pose.cap)} />
        {/* The barrel again, over the cap, so that it comes out of the cap's opening. */}
        <CalibratedPen
          ref={barrel}
          style={{
            clipPath: `inset(0 0 ${100 - ((stationery.pen.capSeat.y + stationery.cap.openingDepth) / stationery.pen.height) * 100}% 0)`,
            ...place(pose.pen),
          }}
        />

        {/* The front of the bottle, over the nib while it is dipped. */}
        <svg ref={front} viewBox={view} className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden="true" style={{ visibility: "hidden" }}>
          <g transform={bottleTransform}>
            <clipPath id={frontId}>
              <path
                d={`M0,${mouth.y} H${mouth.x - mouth.width / 2} A${mouth.width / 2},75 0 0 0 ${mouth.x + mouth.width / 2},${mouth.y} H${bottle.width} V${bottle.height} H0 Z`}
              />
            </clipPath>
            <g clipPath={`url(#${frontId})`}>{bottleImage}</g>
          </g>
        </svg>
      </div>
    </div>
  );
}
