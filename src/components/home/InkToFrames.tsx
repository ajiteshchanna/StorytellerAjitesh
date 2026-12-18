/* Chapter II: the ink thread lands on a strip of film carrying the five films. */
import Link from "next/link";
import { Reveal } from "@/components/motion/Reveal";
import { ThreadMark } from "@/components/motion/ThreadMark";
import { getFilms } from "@/content";
import { ChapterHeading } from "./ChapterHeading";
import { FilmStrip } from "./FilmStrip";

export function InkToFrames() {
  return (
    <section data-chapter id="films" aria-labelledby="frames-title" className="relative py-14 md:py-20">
      <ThreadMark side="left" />
      <div className="page-container">
        <div className="grid items-end gap-4 md:grid-cols-[1fr_auto]">
          <ChapterHeading id="frames-title" numeral="II" size="xl">
            From Ink to Frames
          </ChapterHeading>
          <Reveal className="md:pb-3">
            <Link
              href="/films"
              className="group inline-flex min-h-11 items-center gap-3 font-hand text-3xl text-wax underline decoration-wax/40 underline-offset-[6px] hover:decoration-wax"
            >
              All the films
              <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
                →
              </span>
            </Link>
          </Reveal>
        </div>
      </div>
      <ThreadMark side="left" className="mt-6" />
      {/* Room for the thread to cross from the margin to the strip. */}
      <div className="mt-24 md:mt-28">
        <FilmStrip films={getFilms()} />
      </div>
    </section>
  );
}
