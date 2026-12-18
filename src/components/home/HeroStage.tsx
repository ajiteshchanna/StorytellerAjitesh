"use client";

/*
 * The hero's handwriting stage and the one control that belongs to it. The server draws the
 * capped pen and the bottle (see HandwritingStage); this starts the writing after the page is
 * up. The first visit in a browser session plays the introduction pace; after that, or with
 * reduced motion, or after "Skip intro", the page shows the finished writing and stays still.
 */
import { createPortal } from "react-dom";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { HandwritingStage, type StageHandle } from "@/components/manuscript/HandwritingStage";
import { layouts, paces } from "@/config/handwriting";
import { useMediaQuery } from "@/hooks/useMediaQuery";

declare global {
  interface Window {
    /** Development only, for the verification scripts. */
    heroStage?: StageHandle | null;
  }
}

const SEEN_KEY = "ac-intro-seen";
const listeners = new Set<() => void>();
const subscribe = (notify: () => void) => {
  listeners.add(notify);
  return () => listeners.delete(notify);
};
const readSeen = () => {
  try {
    return window.sessionStorage.getItem(SEEN_KEY) === "1";
  } catch {
    return false;
  }
};
const markSeen = () => {
  try {
    window.sessionStorage.setItem(SEEN_KEY, "1");
  } catch {
    /* Private mode: the intro may play again, which is harmless. */
  }
  listeners.forEach((notify) => notify());
};
const noop = () => () => {};

const control =
  "min-h-11 px-1 text-xs tracking-wide text-secondary underline underline-offset-4 hover:text-ink";

export function HeroStage() {
  const landscape = useRef<StageHandle>(null);
  const portraitStage = useRef<StageHandle>(null);
  const progress = useRef(0);
  const finishedBefore = useRef(false);

  const seen = useSyncExternalStore(subscribe, readSeen, () => false);
  // Skip and Replay mean nothing until the script has run, so the server does not draw them.
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const portrait = useMediaQuery("(max-width: 639px), (max-aspect-ratio: 1/1)");
  const [runs, setRuns] = useState(0);
  const [finished, setFinished] = useState(false);

  // Finished writing is shown, not played, once it has been seen or when motion is unwanted.
  const still = reduced || (seen && runs === 0);
  const current = () => (portrait ? portraitStage.current : landscape.current);

  const onProgress = useCallback((value: number) => {
    const done = value >= 1;
    if (done === finishedBefore.current) return;
    finishedBefore.current = done;
    setFinished(done); // Only when the end is reached or left, never on every frame.
    if (done) markSeen();
  }, []);

  useEffect(() => {
    if (still) return;
    const start = window.setTimeout(() => current()?.restart(), runs ? 150 : 900);
    return () => window.clearTimeout(start);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `current` only reads refs and `portrait`.
  }, [still, runs, portrait]);

  useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    window.heroStage = current();
    return () => {
      window.heroStage = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [portrait]);

  const over = still || finished;
  const slot = mounted ? document.getElementById("hero-controls") : null;

  return (
    <>
      {/* Skip and Replay sit in the title row, which the server draws (see Opening). */}
      {slot &&
        createPortal(
          over ? (
            !reduced && (
              <button type="button" onClick={() => setRuns((count) => count + 1)} className={control}>
                Replay intro
              </button>
            )
          ) : (
            <button type="button" onClick={() => current()?.seek(1)} className={control}>
              Skip intro
            </button>
          ),
          slot,
        )}

      {/* The two shapes are drawn by the server and switched by CSS, so the first paint is right
          at any width; only the one that is shown runs the engine. */}
      <div className="hidden h-full w-full sm:block tall:hidden">
        <HandwritingStage
          ref={landscape}
          layout={layouts.landscape}
          pace={paces.introduction}
          still={still}
          active={!portrait}
          progress={progress}
          onProgress={onProgress}
        />
      </div>
      <div className="h-full w-full sm:hidden tall:block">
        <HandwritingStage
          ref={portraitStage}
          layout={layouts.portrait}
          pace={paces.introduction}
          still={still}
          active={portrait}
          progress={progress}
          onProgress={onProgress}
        />
      </div>
    </>
  );
}
