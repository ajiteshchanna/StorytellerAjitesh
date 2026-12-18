/* Chapter I: the introduction and portrait, set as an asymmetric editorial spread. */
import Image from "next/image";
import Link from "next/link";
import { InkUnderline } from "@/components/motion/InkUnderline";
import { Reveal } from "@/components/motion/Reveal";
import { ThreadMark } from "@/components/motion/ThreadMark";
import { profile } from "@/content";
import { site } from "@/content/site";
import { ChapterHeading } from "./ChapterHeading";

/** Underlines phrases inside the approved text, without rewording it. */
function withUnderlines(text: string, phrases: readonly string[]) {
  // Trailing punctuation stays with its word, so that it cannot wrap onto a line of its own.
  const pattern = new RegExp(`(${phrases.join("|")})([.,;]?)`);
  const parts = text.split(pattern);
  const out: React.ReactNode[] = [];
  for (let i = 0; i < parts.length; i += 3) {
    out.push(parts[i]);
    const phrase = parts[i + 1];
    if (phrase) {
      out.push(
        <span key={i} className="whitespace-nowrap">
          <InkUnderline>{phrase}</InkUnderline>
          {parts[i + 2]}
        </span>,
      );
    }
  }
  return out;
}

/* The notes on the page beneath the portrait quote the introduction's own words. */
const notes = ["human emotions", "cinema", "mythology"];

/** A piece of translucent tape across a corner. */
const Tape = ({ className }: { className: string }) => (
  <span aria-hidden="true" className={`absolute z-20 h-6 w-20 bg-gold/45 shadow-[0_1px_2px_rgba(60,48,28,0.18)] ${className}`} />
);

export function Storyteller() {
  const [lead, ...rest] = profile.introduction;

  return (
    <section data-chapter id="storyteller" aria-labelledby="storyteller-title" className="relative scroll-mt-4 pt-16 pb-10 md:pt-24 md:pb-14">
      <ThreadMark side="left" className="md:hidden" />
      <div className="page-container grid gap-12 md:grid-cols-12 md:items-center md:gap-x-10">
        <div className="md:col-span-6">
          <ChapterHeading id="storyteller-title" numeral="I">
            The Storyteller
          </ChapterHeading>
          <Reveal as="p" className="mt-9 font-serif text-[1.7rem] leading-[1.28] text-primary sm:text-4xl">
            {withUnderlines(lead!, ["storyteller", "everyday life"])}
          </Reveal>
          {rest.map((paragraph) => (
            <Reveal key={paragraph} as="p" delay={0.1} className="mt-7 max-w-[34rem] text-lg leading-relaxed text-primary">
              {paragraph}
            </Reveal>
          ))}
          <Reveal className="mt-10">
            <Link
              href="/about"
              className="group inline-flex min-h-11 items-center gap-3 font-hand text-3xl text-wax underline decoration-wax/40 underline-offset-[6px] hover:decoration-wax"
            >
              More about me
              <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
                →
              </span>
            </Link>
          </Reveal>
        </div>

        {/* The portrait is a print, taped to a page of the notebook that carries the notes. */}
        <div className="relative md:col-span-5 md:col-start-8">
          <div className="relative mx-auto max-w-[24rem] md:max-w-none">
            {/* On phones the thread keeps to the margin until the print, then passes behind it. */}
            <ThreadMark side="left" className="absolute top-[-0.5rem] md:hidden" />
            <ThreadMark side="here" className="absolute left-1/2 top-0 hidden md:block" />
            <figure className="relative z-10 -rotate-[1.4deg] bg-[#fffdf8] p-2.5 pb-3 outline outline-1 outline-ink/10 shadow-lifted sm:p-3">
              <Tape className="-left-1 -top-2 -rotate-[38deg] md:-left-5" />
              <Tape className="-right-1 -top-2 rotate-[38deg] md:-right-5" />
              <Image
                src={profile.portrait.src}
                alt={profile.portrait.alt}
                width={profile.portrait.width}
                height={profile.portrait.height}
                sizes="(min-width: 768px) 38vw, 88vw"
                className="block h-auto w-full"
              />
              <figcaption className="pt-1 text-center font-hand text-3xl leading-none text-ink">{site.name}</figcaption>
            </figure>
            <div className="sheet ruled relative -mt-6 ml-5 mr-[-0.75rem] rotate-[1.6deg] px-7 pb-5 pt-12">
              <span aria-hidden="true" className="absolute inset-y-0 left-4 w-px bg-wax/45" />
              <ul className="font-hand text-[1.7rem] leading-[2.75rem] text-wax sm:text-3xl">
                {notes.map((note, index) => (
                  <li key={note} className={index === 1 ? "pl-8" : index === 2 ? "pl-3" : ""}>
                    {note}
                  </li>
                ))}
              </ul>
            </div>
            <ThreadMark side="here" className="absolute bottom-0 left-1/2" />
          </div>
        </div>
      </div>
    </section>
  );
}
