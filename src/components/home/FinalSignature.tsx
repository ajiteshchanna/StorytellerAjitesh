/* Chapter VII: the closing page, with the contact details, the portfolio and the seal. */
import { Reveal } from "@/components/motion/Reveal";
import { ThreadMark } from "@/components/motion/ThreadMark";
import { contact, profile } from "@/content";
import { site } from "@/content/site";
import { ChapterHeading } from "./ChapterHeading";
import { WaxSeal } from "./WaxSeal";

export function FinalSignature() {
  return (
    <section data-chapter id="contact" aria-labelledby="signature-title" className="relative pb-24 pt-14 md:pb-32 md:pt-20">
      <ThreadMark side="left" />
      <div className="page-container">
        <ChapterHeading id="signature-title" numeral="VII · The Final Signature" size="xl">
          Let&rsquo;s create something together.
        </ChapterHeading>

        <div className="mt-10 grid gap-10 md:grid-cols-12 md:gap-x-10">
          <Reveal className="md:col-span-7">
            {contact.email && (
              <a
                href={`mailto:${contact.email}`}
                className="inline-block break-all font-serif text-3xl text-ink underline decoration-ink/30 underline-offset-[6px] hover:decoration-ink sm:text-4xl"
              >
                {contact.email}
              </a>
            )}
            <ul className="mt-8 grid gap-x-8 gap-y-1 sm:grid-cols-2">
              {contact.socials.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex min-h-11 items-baseline gap-3 border-b border-ink/15 py-2 hover:border-ink"
                  >
                    <span className="w-24 shrink-0 text-xs font-semibold uppercase tracking-[0.2em] text-secondary">{social.label}</span>
                    <span className="text-ink">{social.handle}</span>
                    <span aria-hidden="true" className="ml-auto text-ink opacity-0 transition-opacity group-hover:opacity-100">
                      ↗
                    </span>
                    <span className="sr-only">, opens in a new tab</span>
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.1} className="md:col-span-4 md:col-start-9 md:pt-2">
            <p className="font-hand text-3xl text-wax">the whole story, on one page</p>
            <a
              href={profile.portfolioPdf}
              download
              className="mt-4 inline-flex min-h-12 items-center gap-3 bg-ink px-6 text-sm font-semibold uppercase tracking-[0.14em] text-paper transition-colors hover:bg-primary"
            >
              Download the portfolio
              <span aria-hidden="true">↓</span>
            </a>
            <p className="mt-3 text-sm text-secondary">One-page creative portfolio · PDF · 2.6 MB</p>
          </Reveal>
        </div>

        <ThreadMark side="left" />
        {/* Room for the thread to cross from the margin to the seal. */}
        <div className="mt-32 md:mt-40">
          <WaxSeal />
          <p className="mt-10 text-center font-hand text-4xl text-wax">— {site.name}</p>
        </div>
      </div>
    </section>
  );
}
