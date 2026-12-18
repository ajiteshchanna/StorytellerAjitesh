import type { Metadata } from "next";
import { FilmCard } from "@/components/archive/FilmCard";
import { Prop } from "@/components/archive/Prop";
import { Scribble } from "@/components/archive/Scribble";
import { getFilms } from "@/content";

export const metadata: Metadata = {
  title: "Films",
  description: "The Screening Room: five films by Ajitesh Channa.",
};

export default function FilmsPage() {
  const films = getFilms();

  return (
    <>
      {/* A long sheet of parchment laid across the leather, torn along both edges. The objects sit on top of it. */}
      <section aria-labelledby="archive-title" className="arc-opening">
        <div className="arc-sheetwrap" aria-hidden="true">
          <div className="arc-torn tear-a" />
        </div>
        <div className="arc-wide arc-opening-grid">
          <div>
            <p className="arc-kicker text-(--arc-text) font-semibold">The Archive</p>
            <h1 id="archive-title" className="arc-title mt-4">
              <span>From Ink</span>
              <span>to Frames</span>
            </h1>
            <Scribble />
            <p className="arc-hand arc-note mt-6">A collection of visual stories — where ink finds its way to the screen.</p>
            <a href="#screening-room" className="arc-btn arc-btn-burgundy mt-9">
              Enter the Screening Room
              <span aria-hidden="true">↓</span>
            </a>
          </div>

          <div className="arc-desk" aria-hidden="true">
            <Prop name="sketch" sizes="(min-width: 1024px) 26rem, 70vw" className="left-[20%] top-[12%] w-[64%] -rotate-3" />
            <Prop name="clip" sizes="64px" className="left-[44%] top-[7%] w-[11%] -rotate-3" />
            <Prop name="quill" sizes="(min-width: 1024px) 13rem, 30vw" className="-right-[3%] -top-[8%] w-[30%] rotate-6" />
            <Prop name="books" sizes="(min-width: 1024px) 22rem, 55vw" className="-bottom-[10%] -left-[6%] w-[52%]" />
            <Prop name="compass" sizes="(min-width: 1024px) 15rem, 40vw" className="-bottom-[6%] right-[2%] w-[36%] rotate-6" />
          </div>
        </div>
      </section>

      <section id="screening-room" aria-labelledby="room-title" className="arc-room">
        <Prop name="reel" sizes="12rem" className="left-[1%] top-[5.5rem] hidden w-40 -rotate-6 xl:block 2xl:w-52" />
        <Prop name="camera" sizes="12rem" className="right-[2%] top-[4.5rem] hidden w-40 xl:block 2xl:w-52" />
        <Prop name="binoculars" sizes="16rem" className="-bottom-2 left-[1%] hidden w-56 -rotate-6 xl:block 2xl:w-72" />
        <div className="arc-wide relative">
          <div className="mx-auto max-w-3xl text-center">
            <p className="arc-kicker text-(--arc-brass)">Now showing</p>
            <h2 id="room-title" className="arc-serif arc-room-title mt-3">
              The Screening Room
            </h2>
            <div className="arc-rule mx-auto mt-6 w-56" />
          </div>
          <ul className="arc-grid mt-20 md:mt-24">
            {films.map((film, index) => (
              <li key={film.slug}>
                <FilmCard film={film} index={index} />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
