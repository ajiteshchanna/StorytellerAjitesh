/* Chapter V: the works in development, as loose pages from an unfinished notebook. */
import Link from "next/link";
import { DrawSvg } from "@/components/motion/DrawSvg";
import { Reveal } from "@/components/motion/Reveal";
import { ThreadMark } from "@/components/motion/ThreadMark";
import { getExperiments } from "@/content";
import { ChapterHeading } from "./ChapterHeading";

function Stroke({ d, w = 1.7, className = "" }: { d: string; w?: number; className?: string }) {
  return (
    <path
      data-draw
      pathLength={1}
      strokeDasharray={1}
      d={d}
      fill="none"
      strokeWidth={w}
      vectorEffect="non-scaling-stroke"
      className={`ink-stroke ${className}`}
    />
  );
}

/*
 * Four different scraps, in the order of the portfolio: ruled paper torn along the foot,
 * squared paper torn along the head, kraft paper folded across the middle, an index card.
 * Each stops where the work stops: nothing is written that is not known.
 */
const pages = [
  {
    place: "md:col-span-5 md:col-start-1",
    turn: "-rotate-[2deg]",
    paper: "ruled bg-[#fbf8f0] px-8 pb-12 pt-14",
    edge: "polygon(0 0,100% 0,100% 97%,92% 100%,80% 96%,66% 100%,50% 97%,34% 100%,20% 96%,8% 100%,0 97%)",
    tape: ["-top-3 left-8 -rotate-6"],
    title: "text-5xl sm:text-6xl",
    art: (
      <DrawSvg viewBox="0 0 200 56" preserveAspectRatio="none" className="mt-7 h-14 w-full overflow-visible" triggerSelector="li" duration={1.3} stagger={0.3}>
        <Stroke d="M2 10 C24 2 44 18 68 9 S112 4 140 11 S178 6 198 9" className="opacity-55" />
        <Stroke d="M2 28 C28 34 50 21 80 28 S130 33 150 26" className="opacity-55" />
        <Stroke d="M2 46 C18 41 34 50 52 45" className="opacity-55" />
      </DrawSvg>
    ),
  },
  {
    place: "md:col-span-5 md:col-start-8 md:mt-12",
    turn: "rotate-[1.6deg]",
    paper: "squared bg-[#f9f5ea] px-7 pb-10 pt-12",
    edge: "polygon(0 3%,10% 0,24% 4%,40% 0,58% 3%,74% 0,90% 4%,100% 0,100% 100%,0 100%)",
    tape: ["-top-2 right-6 rotate-[5deg]", "-top-2 left-6 -rotate-[8deg] w-14"],
    title: "text-5xl sm:text-6xl",
    art: (
      <DrawSvg viewBox="0 0 200 60" preserveAspectRatio="xMinYMin meet" className="mt-6 h-20 w-full overflow-visible" triggerSelector="li" duration={1.2} stagger={0.2}>
        {/* Three frames of a storyboard, none of them drawn yet. */}
        <Stroke d="M4 8 H62 V42 H4 Z" />
        <Stroke d="M72 8 H130 V42 H72 Z" />
        <Stroke d="M140 8 H198 V42 H140 Z" />
        <Stroke d="M4 52 H40 M72 52 H100 M140 52 H170" w={1.3} className="opacity-60" />
        <Stroke d="M150 16 L188 34 M188 16 L150 34" w={1.2} className="opacity-45" />
      </DrawSvg>
    ),
  },
  {
    place: "md:col-span-5 md:col-start-2 md:mt-4",
    turn: "rotate-[1deg]",
    paper:
      "bg-[#efe4cb] px-9 pb-11 pt-12 before:absolute before:inset-x-0 before:top-1/2 before:h-px before:bg-ink/15 before:shadow-[0_1px_0_rgba(255,255,255,0.5)]",
    edge: "polygon(0 0,100% 0,100% 100%,0 100%)",
    tape: ["-top-2 left-6 -rotate-[28deg]", "-top-2 right-6 rotate-[28deg]"],
    title: "text-6xl sm:text-7xl",
    art: (
      <DrawSvg viewBox="0 0 200 40" preserveAspectRatio="none" className="mt-6 h-10 w-full overflow-visible" triggerSelector="li" duration={1.5} stagger={0.4}>
        <Stroke d="M2 16 C22 8 40 22 66 14 S110 8 132 15 S160 17 176 14" className="opacity-55" />
        <Stroke d="M186 15 H192 M197 15 H200" className="opacity-55" />
        <Stroke d="M2 34 C14 28 26 38 42 32" className="opacity-55" />
      </DrawSvg>
    ),
  },
  {
    place: "md:col-span-4 md:col-start-8 md:mt-14",
    turn: "-rotate-[1.8deg]",
    paper: "ruled border-t-[3px] border-wax/60 bg-[#fffdf8] px-7 pb-9 pt-10",
    edge: "polygon(0 0,100% 0,100% 100%,0 100%)",
    tape: [],
    title: "text-5xl sm:text-6xl",
    art: (
      <DrawSvg viewBox="0 0 120 40" preserveAspectRatio="xMinYMid meet" className="mt-5 h-12 w-40 overflow-visible" triggerSelector="li" duration={1.1} stagger={0.3}>
        <Stroke d="M4 28 C26 6 62 6 92 24" w={1.9} />
        <Stroke d="M80 14 L93 25 L77 31" w={1.9} />
        <Stroke d="M104 30 H106 M112 30 H114" w={2.4} />
      </DrawSvg>
    ),
    clip: true,
  },
];

export function CreativeLab() {
  const experiments = getExperiments();

  return (
    <section data-chapter id="lab" aria-labelledby="lab-title" className="relative py-14 md:py-20">
      <div className="page-container">
        <div className="grid items-end gap-4 md:grid-cols-[1fr_auto]">
          <ChapterHeading id="lab-title" numeral="V">
            The Creative Lab
          </ChapterHeading>
          <Reveal className="md:pb-3">
            <Link
              href="/creative-lab"
              className="group inline-flex min-h-11 items-center gap-3 font-hand text-3xl text-wax underline decoration-wax/40 underline-offset-[6px] hover:decoration-wax"
            >
              Open the notebook
              <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
                →
              </span>
            </Link>
          </Reveal>
        </div>

        <ThreadMark side="right" className="mt-5" />
        <ul className="mt-5 grid gap-x-8 gap-y-14 md:grid-cols-12 md:gap-y-6">
          {experiments.map((experiment, index) => {
            const { place, turn, paper, edge, tape, title, art, clip } = pages[index % pages.length]!;
            return (
              <Reveal as="li" key={experiment.slug} delay={(index % 2) * 0.1} className={`relative ${place}`}>
                <ThreadMark side="here" className="absolute left-1/2 top-0" />
                <div className={`${turn} relative drop-shadow-[0_5px_8px_rgba(60,48,28,0.14)]`}>
                  <div className={`relative ${paper}`} style={{ clipPath: edge }}>
                    <p className="text-[0.7rem] font-semibold uppercase tracking-[0.3em] text-wax">
                      {experiment.status === "in-progress" ? "In development" : "Idea"}
                    </p>
                    <h3 className={`mt-2 font-hand leading-[1.05] text-ink ${title}`}>{experiment.title}</h3>
                    {art}
                  </div>
                  {clip && (
                    <svg aria-hidden="true" viewBox="0 0 30 80" className="absolute -top-5 right-8 h-14 w-5 overflow-visible">
                      <path d="M10 62 V14 C10 2 24 2 24 14 V66 C24 80 4 80 4 66 V24" className="ink-stroke opacity-60" strokeWidth={1.8} />
                    </svg>
                  )}
                  {tape.map((position) => (
                    <span key={position} aria-hidden="true" className={`absolute h-6 w-20 bg-gold/55 ${position}`} />
                  ))}
                </div>
              </Reveal>
            );
          })}
        </ul>

      </div>
    </section>
  );
}
