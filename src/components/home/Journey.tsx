/* Chapter VI: the FTII courses and the NSD workshop, as one short line of dates. */
import Link from "next/link";
import { DrawSvg } from "@/components/motion/DrawSvg";
import { Reveal } from "@/components/motion/Reveal";
import { ThreadMark } from "@/components/motion/ThreadMark";
import { training } from "@/content";
import { ChapterHeading } from "./ChapterHeading";

/** An ink blot where a date is pinned to the line: round, but not quite. */
const Blot = ({ className }: { className: string }) => (
  <svg aria-hidden="true" viewBox="0 0 20 20" className={`absolute h-[1.1rem] w-[1.1rem] ${className}`}>
    <path d="M10 1.6 C14.5 1.2 18.6 5 18.2 10.2 C17.8 15.4 13.8 18.9 9.6 18.3 C4.8 17.7 1.4 14 1.9 9.4 C2.3 5 5.6 1.9 10 1.6 Z" fill="var(--ink)" />
  </svg>
);

export function Journey() {
  // The portfolio lists the newest first; the line of time runs the other way.
  const entries = [...training].reverse();

  return (
    <section data-chapter id="journey" aria-labelledby="journey-title" className="relative py-14 md:py-20">
      <ThreadMark side="left" />
      <div className="page-container">
        <ChapterHeading id="journey-title" numeral="VI">
          The Journey
        </ChapterHeading>

        <ol className="relative mt-10 grid gap-10 pl-10 md:grid-cols-4 md:gap-10 md:pl-0">
          {/* The line of time, drawn by hand: a firm pass and a lighter one over it. */}
          <DrawSvg
            viewBox="0 0 1000 14"
            preserveAspectRatio="none"
            className="absolute left-0 right-0 top-[0.1rem] hidden h-3.5 w-full overflow-visible md:block"
            triggerSelector="ol"
            duration={1.8}
          >
            <path data-draw pathLength={1} strokeDasharray={1} d="M0 8 C90 2 170 12 280 7 S470 3 560 8 S790 12 880 6 S960 5 1000 7" fill="none" strokeWidth={2.4} vectorEffect="non-scaling-stroke" className="ink-stroke" />
            <path data-draw pathLength={1} strokeDasharray={1} d="M20 9 C140 5 250 10 400 7 S700 9 840 7" fill="none" strokeWidth={1} vectorEffect="non-scaling-stroke" className="ink-stroke opacity-45" />
          </DrawSvg>
          <DrawSvg
            viewBox="0 0 8 200"
            preserveAspectRatio="none"
            className="absolute bottom-3 left-[0.5rem] top-3 h-[calc(100%-1.5rem)] w-2 overflow-visible md:hidden"
            triggerSelector="ol"
            duration={1.8}
          >
            <path data-draw pathLength={1} strokeDasharray={1} d="M4 0 C1 40 7 80 4 100 S1 160 4 200" fill="none" strokeWidth={2.4} className="ink-stroke" />
          </DrawSvg>

          {entries.map((entry, index) => (
            <Reveal as="li" key={entry.title} delay={index * 0.1} className="relative md:pt-9">
              <Blot className="-left-10 top-2.5 md:left-0 md:top-0" />
              <p className="font-hand text-5xl leading-none text-wax">{entry.endYear}</p>
              <h3 className="mt-3 text-[1.7rem] leading-[1.15] text-ink">{entry.title}</h3>
              <p className="mt-3 text-xs font-semibold uppercase leading-relaxed tracking-[0.14em] text-secondary">{entry.institution}</p>
              {entry.description && <p className="mt-2 font-serif text-lg italic leading-snug text-secondary">{entry.description}</p>}
            </Reveal>
          ))}
        </ol>

        <Reveal className="mt-10">
          <Link
            href="/journey"
            className="group inline-flex min-h-11 items-center gap-3 font-hand text-3xl text-wax underline decoration-wax/40 underline-offset-[6px] hover:decoration-wax"
          >
            The full journey
            <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
              →
            </span>
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
