/* Chapter III: the approved article and story titles, set as a two-page manuscript spread. */
import Link from "next/link";
import { Reveal } from "@/components/motion/Reveal";
import { ThreadMark } from "@/components/motion/ThreadMark";
import { contact, getWritings, hasPage } from "@/content";
import type { Writing } from "@/types/content";
import { ChapterHeading } from "./ChapterHeading";

/** A title is a link only when its text exists in the project; otherwise it is just a title. */
function Title({ writing, className }: { writing: Writing; className: string }) {
  return hasPage(writing) ? (
    <Link href={`/writings/${writing.slug}`} className={`${className} underline decoration-ink/30 underline-offset-4 hover:decoration-ink`}>
      {writing.title}
    </Link>
  ) : (
    <span className={className}>{writing.title}</span>
  );
}

const roman = ["i", "ii", "iii", "iv", "v", "vi"];

export function StoriesInWords() {
  const writings = getWritings();
  const articles = writings.filter((writing) => writing.kind === "article");
  const stories = writings.filter((writing) => writing.kind === "story");
  const medium = contact.socials.find((social) => social.label === "Medium");

  return (
    <section data-chapter id="words" aria-labelledby="words-title" className="relative py-14 md:py-20">
      <div className="page-container">
        <ThreadMark side="right" className="lg:hidden" />
        <ChapterHeading id="words-title" numeral="III">
          Stories in Words
        </ChapterHeading>

        {/* Two kinds of writing, on two kinds of paper: a typeset page, and a leaf from the notebook. The thread runs down the gap between them like a spine. */}
        <div className="relative mt-10 grid gap-y-14 lg:grid-cols-12 lg:gap-x-10">
          <ThreadMark side="here" className="absolute top-[-1.5rem] hidden lg:left-[58.33%] lg:block" />
          <ThreadMark side="here" className="absolute bottom-[-1.5rem] hidden lg:left-[58.33%] lg:block" />

          <Reveal className="lg:col-span-7">
            <div className="sheet relative -rotate-[0.6deg] px-6 pb-7 pt-9 sm:px-10">
              {/* A paperclip, drawn. */}
              <svg aria-hidden="true" viewBox="0 0 30 80" className="absolute -top-4 right-8 h-16 w-6 overflow-visible">
                <path d="M10 62 V14 C10 2 24 2 24 14 V66 C24 80 4 80 4 66 V24" className="ink-stroke opacity-60" strokeWidth={1.8} />
              </svg>
              <p className="font-hand text-3xl text-wax">cinema writing</p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-[0.3em] text-secondary">Articles &amp; Essays</p>
              <ol className="mt-5 border-t border-ink/25">
                {articles.map((article, index) => (
                  <li key={article.slug} className="grid grid-cols-[2.4rem_1fr] items-baseline gap-3 border-b border-ink/15 py-3.5">
                    <span aria-hidden="true" className="font-hand text-2xl text-wax">
                      {roman[index]}.
                    </span>
                    <Title writing={article} className="font-serif text-[2rem] italic leading-[1.1] text-ink sm:text-[2.6rem]" />
                  </li>
                ))}
              </ol>
              <p className="mt-3 pl-[3.15rem] font-hand text-3xl text-wax">&amp; more</p>
            </div>
        <Reveal className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-2">
              <Link
                href="/writings"
                className="group inline-flex min-h-11 items-center gap-3 font-hand text-3xl text-wax underline decoration-wax/40 underline-offset-[6px] hover:decoration-wax"
              >
                All the writings
                <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
                  →
                </span>
              </Link>
              {medium && (
                <a
                  href={medium.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold tracking-wide text-ink underline underline-offset-4 hover:text-wax"
                >
                  Ajitesh on Medium
                  <span aria-hidden="true">↗</span>
                  <span className="sr-only">, opens in a new tab</span>
                </a>
              )}
            </Reveal>
          </Reveal>

          <Reveal delay={0.12} className="lg:col-span-5 lg:col-start-8 lg:mt-14">
            <div className="sheet ruled relative rotate-[1.2deg] py-9 pl-16 pr-6 sm:pl-20">
              {/* Punched holes, and the margin of the notebook. */}
              <span aria-hidden="true" className="absolute left-4 top-10 flex flex-col gap-12">
                {[0, 1, 2].map((hole) => (
                  <span key={hole} className="block h-4 w-4 rounded-full bg-paper shadow-[inset_0_1px_2px_rgba(60,48,28,0.3)]" />
                ))}
              </span>
              <span aria-hidden="true" className="absolute inset-y-0 left-12 w-px bg-wax/45 sm:left-14" />
              <p className="-mt-2 font-hand text-3xl text-wax">original stories</p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-[0.3em] text-secondary">Original Fiction</p>
              <ol className="mt-5">
                {stories.map((story, index) => (
                  <li key={story.slug} className={`h-[3.4rem] text-[2rem] leading-[3.4rem] sm:text-4xl ${index === 1 ? "pl-6" : index === 2 ? "pl-2" : ""}`}>
                    <Title writing={story} className="font-hand text-ink" />
                  </li>
                ))}
              </ol>
            </div>
          </Reveal>
        </div>
        <ThreadMark side="right" className="mt-6 lg:hidden" />
      </div>
    </section>
  );
}
