import Image from "next/image";
import Link from "next/link";
import type { Film } from "@/types/content";

/* Each print sits a little differently: its own tilt, torn outline, sheet beneath and paper grain position. */
const variants = [
  { tilt: "-1.6deg", under: "2.2deg", pos: "15% 65%" },
  { tilt: "1.1deg", under: "-1.8deg", pos: "75% 25%" },
  { tilt: "-0.7deg", under: "1.5deg", pos: "40% 90%" },
  { tilt: "1.5deg", under: "-2.4deg", pos: "90% 60%" },
  { tilt: "-1.2deg", under: "1.9deg", pos: "10% 15%" },
];

/* "Watch on Instagram" -> "on Instagram", the platform noted by hand on the print. */
const platform = (film: Film) => film.watch?.label.replace(/^Watch\s+/i, "");

export function FilmCard({ film, index }: { film: Film; index: number }) {
  const { slug, title, poster, watch } = film;
  const note = platform(film);
  const portrait = Boolean(poster && poster.height > poster.width);
  const v = variants[index % variants.length]!;

  return (
    <article
      className="arc-card"
      data-edge={index % 3}
      style={{ ["--tilt" as string]: v.tilt, ["--under" as string]: v.under, ["--bgpos" as string]: v.pos }}
    >
      <span className="arc-under" aria-hidden="true" />
      <Image
        src="/assets/cinematic/clip.webp"
        alt=""
        aria-hidden="true"
        width={360}
        height={240}
        sizes="72px"
        className="arc-clip"
      />
      <div className="arc-print" data-portrait={portrait || undefined}>
        <p className="arc-hand arc-num">No. {String(index + 1).padStart(2, "0")}</p>
        {poster ? (
          <Link
            href={`/films/${slug}`}
            tabIndex={-1}
            aria-hidden="true"
            className="arc-photo"
            style={portrait ? { aspectRatio: `${poster!.width} / ${poster!.height}` } : undefined}
          >
            <Image
              src={poster.src}
              alt=""
              fill
              sizes={portrait ? "(min-width: 1024px) 16rem, 45vw" : "(min-width: 1024px) 32rem, (min-width: 640px) 45vw, 90vw"}
            />
          </Link>
        ) : null}
        <div className="arc-body">
        <h3 className="arc-serif arc-card-title">{title}</h3>
        {note ? <p className="arc-hand arc-card-note">{note}</p> : null}
        <div className="arc-actions">
          {watch ? (
            <a href={watch.href} target="_blank" rel="noopener noreferrer" className="arc-btn arc-btn-burgundy">
              Watch Film<span className="sr-only">: {title}, {watch.label} (opens in a new tab)</span>
            </a>
          ) : null}
          <Link href={`/films/${slug}`} className="arc-link">
            Explore<span aria-hidden="true">→</span>
            <span className="sr-only">: {title}</span>
          </Link>
        </div>
        </div>
      </div>
    </article>
  );
}
