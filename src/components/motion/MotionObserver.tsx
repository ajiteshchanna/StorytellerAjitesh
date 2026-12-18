"use client";

/*
 * Says when the page's small scroll motions should play. Reveal, DrawSvg, InkUnderline and the
 * wax seal are drawn by the server and animated by CSS; here, one IntersectionObserver per
 * distance marks each of them `data-in` as it comes into view (or if it is already above the
 * screen, as after a reload part-way down). Nothing is measured, so this is cheap to start.
 * With reduced motion the CSS does not apply and this does nothing.
 *
 * It is placed just after one chapter and starts when React has hydrated the page: changing an
 * element before React had reached it would be reported as a mismatch with what the server sent.
 * (Do not wrap the chapters in Suspense without revisiting this: React would then hydrate them
 * one at a time, later than this runs.)
 */
import { useEffect, useRef } from "react";

/** How far up from the bottom edge of the screen an element must be before it plays. */
const MARGINS: Record<string, string> = {
  "[data-reveal]": "-10%",
  "[data-draw-group]": "-15%",
  "[data-underline]": "-12%",
  "[data-seal-root]": "-25%",
};

export function MotionMark() {
  const marker = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
    // The chapter is the element just before the marker.
    const chapter = marker.current?.previousElementSibling;
    if (!chapter) return;
    const watchers: IntersectionObserver[] = [];

    for (const [selector, margin] of Object.entries(MARGINS)) {
      const elements = chapter.querySelectorAll<HTMLElement | SVGSVGElement>(selector);
      if (!elements.length) continue;
      // What is watched may be a parent (a list item around a drawing): map it back to the mover.
      const movers = new Map<Element, Element[]>();
      for (const element of elements) {
        const sel = (element as HTMLElement).dataset.trigger;
        const target = (sel && element.closest(sel)) || element;
        movers.set(target, [...(movers.get(target) ?? []), element]);
      }
      const watcher = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const above = !!entry.rootBounds && entry.boundingClientRect.bottom <= entry.rootBounds.top;
            if (!entry.isIntersecting && !above) continue;
            watcher.unobserve(entry.target);
            for (const mover of movers.get(entry.target) ?? []) play(mover);
          }
        },
        { rootMargin: `0px 0px ${margin} 0px` },
      );
      movers.forEach((_, target) => watcher.observe(target));
      watchers.push(watcher);
    }
    return () => watchers.forEach((watcher) => watcher.disconnect());
  }, []);

  return <span ref={marker} hidden />;
}

function play(element: Element) {
  const el = element as HTMLElement;
  if ("drawGroup" in el.dataset) {
    // Strokes are drawn one after another, then the fills come in as the last one finishes.
    const strokes = el.querySelectorAll<SVGElement>("[data-draw]");
    strokes.forEach((stroke, i) => stroke.style.setProperty("--i", `${i}`));
    const cs = getComputedStyle(el);
    const seconds = (name: string) => parseFloat(cs.getPropertyValue(name)) || 0;
    const end = seconds("--delay") + seconds("--dur") + seconds("--stagger") * Math.max(0, strokes.length - 1);
    el.style.setProperty("--fade-at", `${Math.max(0, end - 0.4)}s`);
  }
  el.setAttribute("data-in", "");
}
