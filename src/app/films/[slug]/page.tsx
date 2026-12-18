import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Prop } from "@/components/archive/Prop";
import { Scribble } from "@/components/archive/Scribble";
import { getFilm, getFilms } from "@/content";

// Only published slugs exist; anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return getFilms().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/films/[slug]">): Promise<Metadata> {
  const film = getFilm((await params).slug);
  return { title: film?.title };
}

export default async function FilmPage({ params }: PageProps<"/films/[slug]">) {
  const { slug } = await params;
  const film = getFilm(slug);
  if (!film) notFound();

  const films = getFilms();
  const at = films.indexOf(film);
  // The archive is a loop: the first film's previous is the last, and the last film's next is the first.
  const previous = films.at(at - 1) ?? film;
  const next = films.at((at + 1) % films.length) ?? film;
  const { poster, watch } = film;

  // Written content appears only when it exists; nothing is invented to fill a section.
  const hasAbout = Boolean(film.logline || film.synopsis);
  const hasBehind = (film.credits?.length ?? 0) > 0 || (film.stills?.length ?? 0) > 0;

  return (
    <>
      <section aria-labelledby="film-title" className="arc-hero">
        {poster ? (
          <div className="arc-backdrop" aria-hidden="true">
            <Image src={poster.src} alt="" fill sizes="60vw" loading="eager" fetchPriority="low" />
          </div>
        ) : null}
        <Prop name="reel" sizes="14rem" className="-left-8 bottom-16 hidden w-44 -rotate-12 opacity-90 xl:block" />
        <Prop name="camera" sizes="12rem" className="right-[2%] top-3 hidden w-36 opacity-80 2xl:block" />

        <div className="arc-wide arc-hero-grid">
          <div>
            <Link href="/films" className="arc-link arc-link-light">
              <span aria-hidden="true">←</span> Return to Archive
            </Link>
            <p className="arc-hand mt-10 text-3xl text-(--arc-brass)">
              Film No. {String(at + 1).padStart(2, "0")} of {String(films.length).padStart(2, "0")}
            </p>
            <h1 id="film-title" className="arc-serif arc-hero-title mt-2">
              {film.title}
            </h1>
            <Scribble />
            {watch ? (
              <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-3">
                <a href={watch.href} target="_blank" rel="noopener noreferrer" className="arc-btn arc-btn-burgundy">
                  Watch Film<span className="sr-only">: {watch.label} (opens in a new tab)</span>
                </a>
                <p className="arc-hand text-3xl text-(--arc-brass)">{watch.label.replace(/^Watch\s+/i, "")}</p>
              </div>
            ) : null}
          </div>

          {poster ? (
            <div className="arc-framewrap">
              <Image
                src="/assets/cinematic/clip.webp"
                alt=""
                aria-hidden="true"
                width={360}
                height={240}
                sizes="88px"
                className="arc-clip"
                style={{ width: "5.5rem", top: "-2rem" }}
              />
              <div className="arc-frame">
                <Image
                  src={poster.src}
                  alt={poster.alt}
                  width={poster.width}
                  height={poster.height}
                  sizes="(min-width: 1024px) 40rem, 90vw"
                  priority
                />
              </div>
            </div>
          ) : null}
        </div>
      </section>

      {/* Parchment, torn from the leather above and below. */}
      <section aria-label="About this film and more films" className="arc-paper">
        <div className="arc-sheetwrap" aria-hidden="true">
          <div className="arc-torn tear-b" />
        </div>
        <Prop name="compass" sizes="14rem" className="-top-3 right-[3%] z-10 hidden w-40 rotate-6 xl:block" />
        <div className="arc-wide arc-paper-body">
          {hasAbout || hasBehind ? (
            <div className="mb-16 grid max-w-5xl gap-12 md:grid-cols-2">
              {hasAbout ? (
                <div>
                  <h2 className="arc-serif">About the Film</h2>
                  <Scribble />
                  {film.logline ? <p className="arc-hand mt-4 text-3xl text-(--arc-burgundy)">{film.logline}</p> : null}
                  {film.synopsis ? <p className="mt-4 text-lg leading-relaxed">{film.synopsis}</p> : null}
                </div>
              ) : null}
              {hasBehind ? (
                <div>
                  <h2 className="arc-serif">Behind the Frames</h2>
                  <Scribble />
                  {film.credits?.length ? (
                    <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1">
                      {film.credits.map(({ role, name }) => (
                        <div key={`${role}-${name}`} className="contents">
                          <dt className="text-(--arc-text-soft)">{role}</dt>
                          <dd>{name}</dd>
                        </div>
                      ))}
                    </dl>
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : null}

          <nav aria-label="More films">
            <ul className="arc-neighbours">
              <li>
                <Link
                  href={`/films/${previous.slug}`}
                  rel="prev"
                  className="arc-neighbour"
                  data-side="previous"
                  style={{ ["--bgpos" as string]: "20% 70%" }}
                >
                  <span className="arc-hand arc-neighbour-label">← Previous Film</span>
                  <span className="arc-serif arc-neighbour-title">{previous.title}</span>
                </Link>
              </li>
              <li className="arc-seal-item" aria-hidden="true">
                <Image src="/assets/stationery/seal.png" alt="" width={1200} height={1200} sizes="120px" className="arc-seal" />
              </li>
              <li>
                <Link
                  href={`/films/${next.slug}`}
                  rel="next"
                  className="arc-neighbour md:text-right"
                  data-side="next"
                  style={{ ["--bgpos" as string]: "80% 30%" }}
                >
                  <span className="arc-hand arc-neighbour-label">Next Film →</span>
                  <span className="arc-serif arc-neighbour-title">{next.title}</span>
                </Link>
              </li>
            </ul>
          </nav>
          <p className="mt-12 text-center">
            <Link href="/films" className="arc-link">
              <span aria-hidden="true">←</span> Return to Archive
            </Link>
          </p>
        </div>
      </section>
    </>
  );
}
