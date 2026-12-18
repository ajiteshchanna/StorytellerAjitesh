"use client";

/* Development-only controls around the handwriting stage. */
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Pause, Play, Rewind, RotateCcw } from "lucide-react";
import { HandwritingStage, type StageHandle } from "@/components/manuscript/HandwritingStage";
import { layouts, paces, type Pace } from "@/config/handwriting";

gsap.registerPlugin(useGSAP, ScrollTrigger);

declare global {
  interface Window {
    /** For the verification script; this page does not exist in production. */
    manuscriptLab?: StageHandle | null;
  }
}

function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (notify) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", notify);
      return () => list.removeEventListener("change", notify);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

const SPEEDS = [0.25, 0.5, 1, 1.5, 2];

export function ManuscriptLab() {
  const stage = useRef<StageHandle>(null);
  const track = useRef<HTMLDivElement>(null);
  const slider = useRef<HTMLInputElement>(null);
  const readout = useRef<HTMLOutputElement>(null);

  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [paceId, setPaceId] = useState<Pace["id"]>("introduction");
  const [scrollMode, setScrollMode] = useState(false);
  const [showAnchor, setShowAnchor] = useState(false);
  const [showPaths, setShowPaths] = useState(false);
  const [reducedChoice, setReducedChoice] = useState<boolean | null>(null);

  const prefersReduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const portrait = useMediaQuery("(max-width: 639px)");
  const reduced = reducedChoice ?? prefersReduced;
  const layout = portrait ? layouts.portrait : layouts.landscape;
  const scrolling = scrollMode && !reduced;
  const pace = paces[paceId];

  const onProgress = useCallback((progress: number) => {
    if (slider.current) slider.current.value = String(Math.round(progress * 1000));
    if (readout.current) readout.current.textContent = `${Math.round(progress * 100)}%`;
  }, []);

  useEffect(() => {
    window.manuscriptLab = stage.current;
    return () => {
      window.manuscriptLab = null;
    };
  }, []);

  useEffect(() => {
    stage.current?.setSpeed(speed);
  }, [speed, layout, pace, reduced]);

  useGSAP(
    () => {
      if (!scrolling) return;
      const follow = (trigger: ScrollTrigger) => stage.current?.seek(trigger.progress);
      follow(
        ScrollTrigger.create({
          trigger: track.current,
          start: "top top",
          end: "bottom bottom",
          onUpdate: follow,
          onRefresh: follow,
        }),
      );
    },
    { dependencies: [scrolling, layout], revertOnUpdate: true },
  );

  const button =
    "flex items-center gap-1 border border-ink/40 px-3 py-1 text-ink hover:bg-ink hover:text-paper disabled:opacity-40";
  const locked = reduced || scrolling;
  const toggle = (label: string, checked: boolean, change: (value: boolean) => void) => (
    <label className="flex items-center gap-1">
      <input type="checkbox" checked={checked} onChange={(event) => change(event.target.checked)} />
      {label}
    </label>
  );

  return (
    <div ref={track} style={{ height: scrolling ? "600vh" : "100dvh" }}>
      {/* The lab is isolated: no site header or footer around it. */}
      <style>{"body > header, body > footer { display: none }"}</style>
      <h1 className="sr-only">Manuscript lab</h1>

      <div className="sticky top-0 flex h-dvh flex-col overflow-hidden">
        <div className="min-h-0 flex-1 p-2">
          <HandwritingStage
            ref={stage}
            layout={layout}
            pace={pace}
            still={reduced}
            showAnchor={showAnchor}
            showPaths={showPaths}
            onProgress={onProgress}
            onPlayingChange={setPlaying}
          />
        </div>

        <div className="relative z-10 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-t border-grid bg-paper px-3 py-3 text-sm">
          <button type="button" className={button} disabled={locked} onClick={() => (playing ? stage.current?.pause() : stage.current?.play())}>
            {playing ? <Pause size={14} aria-hidden /> : <Play size={14} aria-hidden />}
            {playing ? "Pause" : "Play"}
          </button>
          <button type="button" className={button} disabled={locked} onClick={() => stage.current?.reverse()}>
            <Rewind size={14} aria-hidden />
            Reverse
          </button>
          <button type="button" className={button} disabled={locked} onClick={() => stage.current?.restart()}>
            <RotateCcw size={14} aria-hidden />
            Restart
          </button>
          <label className="flex items-center gap-1">
            Pace
            <select value={paceId} onChange={(event) => setPaceId(event.target.value as Pace["id"])} className="border border-ink/40 bg-paper">
              {Object.values(paces).map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-1">
            Speed
            <select value={speed} onChange={(event) => setSpeed(Number(event.target.value))} className="border border-ink/40 bg-paper">
              {SPEEDS.map((value) => (
                <option key={value} value={value}>
                  {value}×
                </option>
              ))}
            </select>
          </label>
          <label className="flex min-w-56 flex-1 items-center gap-2">
            Progress
            <input
              ref={slider}
              type="range"
              min={0}
              max={1000}
              defaultValue={0}
              disabled={locked}
              className="flex-1"
              onChange={(event) => stage.current?.seek(Number(event.target.value) / 1000)}
            />
            <output ref={readout} className="w-10 tabular-nums">
              0%
            </output>
          </label>
          {toggle("Scroll-driven", scrollMode, setScrollMode)}
          {toggle("Nib anchor", showAnchor, setShowAnchor)}
          {toggle("Stroke paths", showPaths, setShowPaths)}
          {toggle("Reduced motion", reduced, setReducedChoice)}
        </div>
      </div>
    </div>
  );
}
