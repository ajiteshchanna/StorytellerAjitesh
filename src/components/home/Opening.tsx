/*
 * Chapter 0, the opening: the handwriting engine as the hero. This part is drawn by the
 * server; the stage and its one control live in HeroStage.
 */
import Link from "next/link";
import { HeroStage } from "@/components/home/HeroStage";
import { site } from "@/content/site";

const action =
  "inline-flex min-h-12 w-full items-center justify-center gap-2 px-6 text-sm font-semibold uppercase tracking-[0.14em] transition-colors sm:w-auto sm:min-w-[14.5rem]";

export function Opening() {
  return (
    <section
      aria-label="Introduction"
      className="relative flex flex-col overflow-x-clip pb-16 sm:h-[max(calc(100svh-5rem),36rem)] sm:pb-14"
    >
      {/* Without script the pen cannot write: show the words themselves, and no stage. */}
      <noscript>
        <style>{`[data-stage] > :not(.hero-fallback){display:none!important}.hero-fallback{position:static!important;width:auto!important;height:auto!important;margin:1rem 0!important;overflow:visible!important;clip:auto!important;white-space:normal!important}`}</style>
      </noscript>

      <div className="page-container flex min-h-12 items-center justify-between gap-4 pt-1">
        <h1 className="text-[0.7rem] font-semibold uppercase tracking-[0.34em] text-ink sm:text-xs">
          <span className="sr-only">{site.name}, </span>
          {site.brand}
        </h1>
        {/* Skip intro / Replay intro are put here by HeroStage once the script runs. */}
        <div id="hero-controls" className="flex" />
      </div>

      {/* On wide screens the stage takes the space that is left; on phones it keeps its shape. */}
      <div className="page-container relative min-h-0 flex-1 sm:[container-type:size]">
        <div className="flex items-center justify-center sm:absolute sm:inset-0">
          <div className="relative aspect-[2/3] w-full max-w-[26rem] sm:aspect-[3/2] sm:max-w-none sm:w-[min(100cqw,150cqh)] tall:aspect-[2/3] tall:w-[min(100cqw,66.67cqh)]">
            <HeroStage />
          </div>
        </div>
      </div>

      <div className="page-container mt-4 grid items-center gap-5 sm:mt-2 lg:grid-cols-[1fr_auto]">
        <p className="font-serif text-2xl italic text-ink sm:text-3xl">{site.tagline}</p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link href="/films" className={`${action} bg-ink text-paper hover:bg-primary`}>
            Explore My Films
            <span aria-hidden="true">→</span>
          </Link>
          <Link
            href="/writings"
            className={`${action} border border-ink text-ink hover:bg-ink hover:text-paper`}
          >
            Explore My Writings
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>

      <a
        href="#storyteller"
        className="group absolute inset-x-0 bottom-0 mx-auto flex h-14 w-24 flex-col items-center justify-end text-ink"
      >
        <span aria-hidden="true" className="font-hand text-xl leading-none text-ink/80 group-hover:text-ink">scroll</span>
        <span aria-hidden="true" className="mt-1 block h-7 w-px origin-top bg-ink motion-safe:animate-[ink-drip_2.4s_ease-in-out_infinite]" />
        <span className="sr-only">Scroll to the next chapter, The Storyteller</span>
      </a>
    </section>
  );
}
