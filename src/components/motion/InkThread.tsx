"use client";

/*
 * One continuous line of ink behind the chapters. Its route comes from the ThreadMark
 * elements inside: they are read from the page, so the line is rebuilt when the layout
 * changes. As the visitor scrolls, the line is drawn down to a fixed height on screen; the
 * drawn length depends only on the scroll position, so scrolling back rubs it out again.
 * Without JavaScript the line is simply absent, and nothing depends on it. It sits at a
 * negative z-index, above the page background and below the chapters. GSAP is loaded here,
 * after the page is up, and the line waits until the chapters' real heights are known.
 */
import { useEffect, useRef } from "react";
import { chapterSizes } from "@/lib/chapters";

/** Where on the screen the tip of the ink sits, as a fraction of the viewport height. */
const FRONT = 0.62;

interface Mark {
  x: number;
  y: number;
}

/** A repeatable offset in -1..1, so that the wobble is the same on every build. */
const wobble = (n: number) => {
  const x = Math.sin(n * 91.7 + 3.1) * 10000;
  return (x - Math.floor(x)) * 2 - 1;
};

type Cubic = readonly [Mark, Mark, Mark, Mark];

/** The line as a path string, and as the cubic curves that make it up. */
function route(marks: readonly Mark[]) {
  const curves: Cubic[] = [];
  let d = `M${marks[0]!.x.toFixed(1)},${marks[0]!.y.toFixed(1)}`;
  const curve = (from: Mark, a: Mark, b: Mark, to: Mark) => {
    curves.push([from, a, b, to]);
    d += ` C${a.x.toFixed(1)},${a.y.toFixed(1)} ${b.x.toFixed(1)},${b.y.toFixed(1)} ${to.x.toFixed(1)},${to.y.toFixed(1)}`;
  };
  marks.slice(1).forEach((to, i) => {
    const from = marks[i]!;
    const rise = to.y - from.y;
    if (Math.abs(to.x - from.x) < 1) {
      // Straight down the margin, with a slight tremor of the hand.
      const steps = Math.max(1, Math.round(rise / 170));
      let at = from;
      for (let k = 1; k <= steps; k++) {
        const next = {
          x: k === steps ? to.x : to.x + wobble(i * 31 + k) * 7,
          y: from.y + (rise * k) / steps,
        };
        const dy = next.y - at.y;
        curve(at, { x: at.x, y: at.y + dy / 2 }, { x: next.x, y: next.y - dy / 2 }, next);
        at = next;
      }
    } else {
      // From one margin to another in a long S with upright ends.
      curve(from, { x: from.x, y: from.y + rise * 0.6 }, { x: to.x, y: to.y - rise * 0.6 }, to);
    }
  });
  return { d, curves };
}

/** Points along the line with the length so far, measured here: no calls into the page. */
function sample(curves: readonly Cubic[]) {
  const SAMPLES = 14;
  const at = (c: Cubic, t: number): Mark => {
    const u = 1 - t;
    const w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
    return {
      x: c[0].x * w[0]! + c[1].x * w[1]! + c[2].x * w[2]! + c[3].x * w[3]!,
      y: c[0].y * w[0]! + c[1].y * w[1]! + c[2].y * w[2]! + c[3].y * w[3]!,
    };
  };
  const table: { length: number; x: number; y: number }[] = [{ length: 0, x: curves[0]![0].x, y: curves[0]![0].y }];
  for (const curve of curves) {
    for (let k = 1; k <= SAMPLES; k++) {
      const p = at(curve, k / SAMPLES);
      const last = table[table.length - 1]!;
      table.push({ length: last.length + Math.hypot(p.x - last.x, p.y - last.y), x: p.x, y: p.y });
    }
  }
  return table;
}

export function InkThread({ children }: { children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const line = useRef<SVGPathElement>(null);
  const tip = useRef<SVGCircleElement>(null);

  useEffect(() => {
    let dead = false;
    let teardown: (() => void) | undefined;
    void (async () => {
      const [{ gsap, ScrollTrigger }] = await Promise.all([import("@/lib/gsap"), chapterSizes()]);
      if (dead) return;
      const wrap = box.current!;
      const path = line.current!;
      const dot = tip.current!;
      let length = 0;
      /** The line's length as the page measures it, over the length measured here. */
      let scale = 1;
      let table: ReturnType<typeof sample> = [];
      let signature = "";

      const build = (force = false) => {
        const frame = wrap.getBoundingClientRect();
        const width = wrap.clientWidth;
        const gutter = Math.min(64, Math.max(20, window.innerWidth * 0.05));
        const edge = (width - Math.min(width, 1152)) / 2 + gutter;
        const margin = Math.max(10, edge / 2);

        let last = -Infinity;
        const marks: Mark[] = [];
        wrap.querySelectorAll<HTMLElement>("[data-thread]").forEach((element) => {
          // A waypoint that is hidden at this screen size (display: none) has no place on the page.
          if (!element.getClientRects().length) return;
          const rect = element.getBoundingClientRect();
          const side = element.dataset.thread;
          const x = side === "left" ? margin : side === "right" ? width - margin : rect.left - frame.left;
          const y = Math.max(last + 2, rect.top - frame.top);
          last = y;
          marks.push({ x, y });
        });
        if (marks.length < 2) return false;

        // Nothing has moved since the last build: keep the line, rebuilding is not free.
        const next = marks.map((m) => `${Math.round(m.x)},${Math.round(m.y)}`).join(" ");
        if (!force && next === signature) return false;
        signature = next;

        const { d, curves } = route(marks);
        path.setAttribute("d", d);
        table = sample(curves);
        length = path.getTotalLength();
        scale = length / table[table.length - 1]!.length;
        path.style.strokeDasharray = `${length}`;
        return true;
      };

      /** The point of the line that is level with `y` (or the nearest end), and how far along it is. */
      const tipAt = (y: number) => {
        let low = 0;
        let high = table.length - 1;
        if (y <= table[0]!.y) return { reached: 0, x: table[0]!.x, y: table[0]!.y };
        if (y >= table[high]!.y) return { reached: length, x: table[high]!.x, y: table[high]!.y };
        while (high - low > 1) {
          const mid = (low + high) >> 1;
          if (table[mid]!.y < y) low = mid;
          else high = mid;
        }
        const a = table[low]!;
        const b = table[high]!;
        const u = b.y === a.y ? 0 : (y - a.y) / (b.y - a.y);
        return { reached: (a.length + (b.length - a.length) * u) * scale, x: a.x + (b.x - a.x) * u, y };
      };

      const mm = gsap.matchMedia();
      mm.add(
        { calm: "(prefers-reduced-motion: reduce)", live: "(prefers-reduced-motion: no-preference)" },
        (context) => {
          const calm = context.conditions!.calm;

          const draw = () => {
            if (!length) return;
            if (calm) {
              path.style.strokeDashoffset = "0";
              path.style.visibility = "visible";
              dot.style.opacity = "0";
              return;
            }
            const y = window.innerHeight * FRONT - wrap.getBoundingClientRect().top;
            const { reached, x, y: tipY } = tipAt(y);
            path.style.strokeDashoffset = `${length - reached}`;
            // Nothing drawn yet: a round cap would still leave a dot at the end of the line.
            path.style.visibility = reached > 0.5 ? "visible" : "hidden";
            dot.setAttribute("cx", x.toFixed(1));
            dot.setAttribute("cy", tipY.toFixed(1));
            dot.style.opacity = reached > 1 && reached < length - 1 ? "1" : "0";
          };

          const rebuild = () => {
            // A new width means new chapter heights: learn them before following the page.
            void chapterSizes().then(() => {
              if (dead) return;
              if (build()) {
                draw();
                ScrollTrigger.refresh();
              }
            });
          };
          // Always draw on entry: the visitor's motion setting may just have changed.
          if (build(true)) draw();

          const trigger = calm
            ? undefined
            : ScrollTrigger.create({
                trigger: wrap,
                start: "top bottom",
                end: "bottom top",
                onUpdate: draw,
                onRefresh: draw,
              });

          // The page can change height (fonts, resizing): rebuild the route to follow it.
          let pending = 0;
          const later = () => {
            cancelAnimationFrame(pending);
            pending = requestAnimationFrame(rebuild);
          };
          const watcher = new ResizeObserver(later);
          watcher.observe(wrap);
          void document.fonts?.ready.then(later);

          return () => {
            cancelAnimationFrame(pending);
            watcher.disconnect();
            trigger?.kill();
          };
        },
      );
      teardown = () => mm.revert();
    })();
    return () => {
      dead = true;
      teardown?.();
    };
  }, []);

  return (
    <div ref={box} className="relative overflow-x-clip">
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 h-full w-full overflow-visible"
      >
        <path ref={line} fill="none" className="ink-stroke" strokeWidth={2.6} opacity={0.85} />
        <circle ref={tip} r={4} fill="var(--ink)" opacity={0} />
      </svg>
      {/* No z-index here: a stacking context would isolate blend modes inside the chapters. */}
      {children}
    </div>
  );
}
