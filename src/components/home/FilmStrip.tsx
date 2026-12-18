"use client";

/*
 * The filmstrip: strips of film stock, in the page's ink darkened, carrying the five films
 * at their own proportions. The thread from above lands on the strip's top edge and spreads
 * along it like ink along a wet edge; at the foot the strip draws back into a thread. The
 * whole strip, rails included, is one element that unrolls with the scroll, so frames and
 * borders can never drift apart. Each film then develops as the ink reaches it, and is a
 * link to where it can be watched. With reduced motion, or without JavaScript, the finished
 * strip is shown. GSAP is loaded after the page is up, and the triggers are made once the
 * chapters' real heights are known (see lib/chapters.ts); until then CSS keeps the strip
 * rolled up, so that it is not seen to be drawn in at the last moment.
 */
import Image from "next/image";
import { useEffect, useRef } from "react";
import { ThreadMark } from "@/components/motion/ThreadMark";
import { chapterSizes } from "@/lib/chapters";
import type { Film } from "@/types/content";

/** The same height on screen as the thread's tip, so that strip and thread agree. */
const FRONT = "62%";

const rough = { filter: "url(#film-rough)" } as const;
/*
 * Ink arriving on an edge: a hair of a line widens into a lip that runs out along the edge,
 * steep on one side and long and shallow on the other. Seen from the other end it is the
 * strip drawing back into a thread.
 */
const LIP = "M219.5 0 H222.5 C223 14 232 25 262 29 C330 37 420 31 520 35 S760 41 860 37 S960 45 1000 60 H0 C40 44 110 41 150 37 C190 33 216 22 219.5 0 Z";

const listed = "block h-12 w-full sm:h-16";

function Caption({ film, number, className = "" }: { film: Film; number: string; className?: string }) {
  return (
    <div data-caption className={className}>
      <div className="flex items-baseline gap-4">
        <span aria-hidden="true" className="font-hand text-3xl leading-none text-gold">
          {number}
        </span>
        <h3 className="text-3xl leading-tight text-paper sm:text-4xl">{film.title}</h3>
      </div>
      {film.watch && (
        <a
          data-watch
          href={film.watch.href}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 inline-flex min-h-11 items-center gap-2 border-b border-paper/50 text-sm font-semibold tracking-wide text-paper hover:border-gold hover:text-gold focus-visible:outline-paper"
        >
          {film.watch.label}
          <span aria-hidden="true">↗</span>
          <span className="sr-only">, opens in a new tab</span>
        </a>
      )}
    </div>
  );
}

export function FilmStrip({ films }: { films: readonly Film[] }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
    let dead = false;
    let teardown: (() => void) | undefined;
    void (async () => {
      const [{ gsap }] = await Promise.all([import("@/lib/gsap"), chapterSizes()]);
      if (dead) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const q = gsap.utils.selector(root);
        const film = q("[data-film]")[0]!;
        gsap.fromTo(
          film,
          { clipPath: "inset(0 0 100% 0)" },
          {
            clipPath: "inset(0 0 0% 0)",
            ease: "none",
            scrollTrigger: { trigger: film, start: `top ${FRONT}`, end: `bottom ${FRONT}`, scrub: 0.3 },
          },
        );
        // From here the clip is GSAP's: the CSS that held the strip rolled up steps aside.
        root.current!.setAttribute("data-live", "");

        // Each film develops, from the top down and from grey into colour, and un-develops on the way back.
        q("[data-frame]").forEach((frame) => {
          const picture = frame.querySelector("img");
          const reveal = gsap
            .timeline({ scrollTrigger: { trigger: frame, start: `top ${FRONT}`, toggleActions: "play none none reverse" } })
            .from(frame, { clipPath: "inset(0 0 100% 0)", duration: 1.1, ease: "power2.out" });
          if (picture) {
            reveal.fromTo(
              picture,
              { filter: "grayscale(1) contrast(1.3) brightness(0.8)" },
              { filter: "grayscale(0) contrast(1) brightness(1)", duration: 1.6 },
              0,
            );
          }
          const caption = frame.closest("li")?.querySelector("[data-caption]");
          if (caption) reveal.from(caption, { opacity: 0, y: 14, duration: 0.9, ease: "power2.out" }, 0.3);
        });
      });
      teardown = () => {
        mm.revert();
        root.current?.removeAttribute("data-live");
      };
    })();
    return () => {
      dead = true;
      teardown?.();
    };
  }, []);

  return (
    <div ref={root} data-film-root="" className="relative mx-auto w-full max-w-[58rem] [--rail:22px] sm:[--rail:28px] lg:[--rail:34px]">
      <svg aria-hidden="true" width="0" height="0" className="absolute">
        <filter id="film-rough" x="-5%" y="-2%" width="110%" height="104%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035 0.08" numOctaves="2" seed="4" />
          <feDisplacementMap in="SourceGraphic" scale="3.2" />
        </filter>
      </svg>

      <div data-film className="relative">
        {/* The ink arrives. */}
        <svg aria-hidden="true" viewBox="0 0 1000 60" preserveAspectRatio="none" className={`${listed} -mb-[3px]`} style={rough}>
          <path d={LIP} className="fill-[var(--film)]" />
        </svg>

        <div className="film-base relative">
          <div aria-hidden="true" className="film-holes pointer-events-none absolute inset-y-0 left-0 w-[var(--rail)]" style={rough} />
          <div aria-hidden="true" className="film-holes pointer-events-none absolute inset-y-0 right-0 w-[var(--rail)]" style={rough} />

          <ol className="grid gap-9 px-[calc(var(--rail)+0.7rem)] py-1 sm:px-[calc(var(--rail)+1rem)] lg:gap-10">
            {films.map((film, index) => {
              const number = String(index + 1).padStart(2, "0");
              const upright = film.poster ? film.poster.height > film.poster.width : false;
              const link = film.watch?.href;

              const picture = film.poster && (
                <Image
                  src={film.poster.src}
                  alt={film.poster.alt}
                  width={film.poster.width}
                  height={film.poster.height}
                  sizes={upright ? "(min-width: 1024px) 260px, 70vw" : "(min-width: 1024px) 800px, 92vw"}
                  className="block h-auto w-full"
                />
              );
              const glass = (
                <>
                  <span aria-hidden="true" className="pointer-events-none absolute inset-0 shadow-[inset_0_0_64px_rgba(4,6,20,0.5)] transition-opacity duration-500 group-hover/frame:opacity-30 group-has-[[data-watch]:focus-visible]/frame:opacity-30 motion-reduce:transition-none" />
                  <span aria-hidden="true" className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-paper/0 transition-shadow duration-500 group-hover/frame:ring-paper/45 motion-reduce:transition-none" />
                  <span aria-hidden="true" className="pointer-events-none absolute bottom-3 left-3 translate-y-1 bg-black/65 px-3 font-hand text-2xl leading-8 text-paper opacity-0 transition duration-300 group-hover/frame:translate-y-0 group-hover/frame:opacity-100 motion-reduce:transition-none">
                    Watch ↗
                  </span>
                </>
              );
              /* The picture is a link too, for the pointer; the caption's link is the one for keyboards and screen readers. */
              const frame = (extra: string) => (
                <a
                  data-frame
                  href={link}
                  target="_blank"
                  rel="noopener noreferrer"
                  tabIndex={-1}
                  aria-hidden="true"
                  className={`relative block ${extra}`}
                >
                  {picture}
                  {glass}
                </a>
              );

              return (
                <li key={film.slug} className="group/frame">
                  <p aria-hidden="true" className="mb-1.5 flex justify-between text-[0.6rem] font-semibold tracking-[0.32em] text-gold">
                    <span>▸ {number}</span>
                    <span>{number}A</span>
                  </p>
                  {upright ? (
                    <div className="grid gap-5 bg-black/25 p-3 sm:p-4 lg:grid-cols-[auto_1fr] lg:items-center lg:gap-10">
                      {frame("mx-auto w-[min(17rem,72%)] lg:mx-0 lg:w-[17.5rem]")}
                      <Caption film={film} number={number} className="lg:pr-4 [&_h3]:lg:text-5xl" />
                    </div>
                  ) : (
                    <>
                      {frame("w-full")}
                      <Caption film={film} number={number} className="mt-3 flex flex-wrap items-baseline justify-between gap-x-8" />
                    </>
                  )}
                </li>
              );
            })}
          </ol>
        </div>

        {/* ...and draws back into a thread. */}
        <svg aria-hidden="true" viewBox="0 0 1000 60" preserveAspectRatio="none" className={`${listed} -mt-[3px]`} style={rough}>
          <path d={LIP} transform="rotate(180 500 30)" className="fill-[var(--film)]" />
        </svg>

        <ThreadMark side="here" className="absolute left-[22%] top-0" />
        <ThreadMark side="here" className="absolute bottom-0 left-[78%]" />
      </div>
    </div>
  );
}
