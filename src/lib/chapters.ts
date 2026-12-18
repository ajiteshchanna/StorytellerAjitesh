/*
 * The chapters below the opening are not laid out until they are near the screen
 * (`content-visibility: auto`, see globals.css), which keeps the first paint cheap. A skipped
 * chapter has only a guessed height until it has been shown once, so things that depend on
 * where chapters sit (the ink thread, the filmstrip's scroll triggers) wait for the real
 * heights. This shows each chapter once, one at a time, when the browser is idle, and the
 * browser remembers the sizes it saw. Nothing is visible to the reader: it happens off
 * screen, and the opening is never touched.
 */

let running: Promise<void> | null = null;
let measuredAt = 0;

const frames = (count: number) =>
  new Promise<void>((resolve) => {
    const tick = (left: number) => (left ? requestAnimationFrame(() => tick(left - 1)) : resolve());
    tick(count);
  });

const idle = (timeout: number) =>
  new Promise<void>((resolve) => {
    const ric = (window as { requestIdleCallback?: (cb: () => void, options: { timeout: number }) => number }).requestIdleCallback;
    if (ric) ric(() => resolve(), { timeout });
    else setTimeout(resolve, 200);
  });

/** Resolves once every chapter's real height is known at the current width. */
export function chapterSizes(): Promise<void> {
  if (running && measuredAt === window.innerWidth) return running;
  measuredAt = window.innerWidth;
  running = (async () => {
    if (!CSS.supports("content-visibility", "auto")) return; // Everything is laid out anyway.
    if (document.readyState !== "complete") await new Promise((r) => window.addEventListener("load", r, { once: true }));
    for (const section of document.querySelectorAll<HTMLElement>("section[data-chapter]")) {
      await idle(1500); // One chapter per quiet moment, so no single task is long.
      section.style.contentVisibility = "visible";
      await frames(2);
      section.style.contentVisibility = "";
    }
  })();
  return running;
}
