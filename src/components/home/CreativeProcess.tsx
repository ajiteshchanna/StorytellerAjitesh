/* Chapter IV: Observe, Imagine, Write, Create: four notebook sketches, drawn in ink as they scroll into view. */
import { DrawSvg } from "@/components/motion/DrawSvg";
import { Reveal } from "@/components/motion/Reveal";
import { ThreadMark } from "@/components/motion/ThreadMark";
import { ChapterHeading } from "./ChapterHeading";

/** A stroked path that DrawSvg can draw: normalised length, complete until animated. */
function Line({ d, w = 2.3, soft = false }: { d: string; w?: number; soft?: boolean }) {
  return (
    <path
      data-draw
      pathLength={1}
      strokeDasharray={1}
      d={d}
      fill="none"
      strokeWidth={w}
      className={`ink-stroke ${soft ? "opacity-60" : ""}`}
    />
  );
}

/*
 * Sketches, not icons: outlines that overshoot and do not quite close, hatching for shade,
 * a second pass over the lines that matter.
 */
const steps = [
  {
    name: "Observe",
    art: (
      <>
        {/* A viewfinder's corners, and an eye inside them. */}
        <Line d="M7 26 V9 C7 8 8 7 9 7 H26" w={2} />
        <Line d="M94 7 H111 C112 7 113 8 113 9 V26" w={2} />
        <Line d="M113 95 V111 C113 112 112 113 111 113 H95" w={2} />
        <Line d="M26 113 H9 C8 113 7 112 7 111 V94" w={2} />
        <Line d="M15 61 C34 36 84 32 106 60" />
        <Line d="M14 62 C38 90 82 92 107 61" />
        <Line d="M17 60 C38 41 80 39 102 59" w={1.4} soft />
        <Line d="M61 40 C76 39 84 52 82 63 C80 77 67 83 55 80 C43 77 37 64 40 53 C43 45 52 41 61 40" w={2.1} />
        <Line d="M48 52 L54 60 M52 47 L60 58 M60 45 L64 57 M68 47 L67 58 M75 52 L70 61" w={1.1} soft />
        <circle data-fade cx={61} cy={62} r={7.5} fill="var(--ink)" />
        <Line d="M28 40 L22 30 M45 33 L42 22 M64 31 L64 19 M83 34 L88 23 M98 44 L106 36" w={1.8} />
      </>
    ),
  },
  {
    name: "Imagine",
    art: (
      <>
        {/* A thought rising off the page: a cloud holding a moon and stars. */}
        <Line d="M31 79 C12 80 8 58 26 53 C22 36 46 27 58 38 C65 22 94 27 96 46 C114 46 118 71 99 79 C80 82 52 81 31 79" />
        <Line d="M71 44 C59 47 55 65 65 72 C55 75 45 64 49 52 C52 44 62 41 71 44" w={2} />
        <Line d="M64 56 C66 52 69 50 72 50" w={1.1} soft />
        <Line d="M87 50 V60 M82 55 H92" w={1.7} />
        <Line d="M34 52 V60 M30 56 H38" w={1.5} />
        <Line d="M80 69 V73 M78 71 H82" w={1.3} />
        <circle data-draw pathLength={1} strokeDasharray={1} cx={36} cy={95} r={4.6} fill="none" strokeWidth={2} className="ink-stroke" />
        <circle data-draw pathLength={1} strokeDasharray={1} cx={26} cy={108} r={2.8} fill="none" strokeWidth={1.8} className="ink-stroke" />
        <circle data-fade cx={18} cy={115} r={1.6} fill="var(--ink)" />
        <Line d="M46 96 C56 92 60 100 68 94" w={1.2} soft />
      </>
    ),
  },
  {
    name: "Write",
    art: (
      <>
        {/* A fountain pen across the page, and a line of handwriting under it. */}
        <Line d="M101 9 L112 18 L62 74 L50 66 Z" />
        <Line d="M95 15 L106 24" w={1.5} soft />
        <Line d="M50 66 L62 74 L49 93 C45 98 42 97 40 95 L34 90 C32 88 33 86 35 82 Z" w={2.1} />
        <Line d="M35 82 L50 90" w={1.4} />
        <Line d="M41 89 L36 99" w={1.8} />
        <circle data-draw pathLength={1} strokeDasharray={1} cx={47} cy={86} r={2.4} fill="none" strokeWidth={1.5} className="ink-stroke" />
        <Line d="M6 112 C14 102 20 112 28 106 C34 101 38 112 48 106 C56 101 60 112 70 106 C78 102 84 110 92 106 C98 103 104 108 113 105" w={2} />
        <Line d="M10 119 C40 116 80 118 114 115" w={1.1} soft />
      </>
    ),
  },
  {
    name: "Create",
    art: (
      <>
        {/* A clapperboard, snapped. */}
        <Line d="M12 52 L108 51 L110 107 L10 108 Z" />
        <Line d="M17 62 L104 61" w={1.5} />
        <Line d="M28 77 H70 M28 89 H92 M28 100 H56" w={1.6} soft />
        <Line d="M9 44 L104 22 L109 38 L14 60 Z" />
        <Line d="M25 53 L21 38 M44 48 L40 32 M63 44 L59 27 M82 39 L78 23" w={1.9} />
        <Line d="M104 22 L111 12 M110 30 L118 26 M96 18 L97 7" w={1.8} />
        <Line d="M8 60 C6 70 9 78 8 86" w={1.1} soft />
      </>
    ),
  },
];

export function CreativeProcess() {
  return (
    <section data-chapter id="process" aria-labelledby="process-title" className="relative py-14 md:py-20">
      <ThreadMark side="right" />
      <div className="page-container">
        <ChapterHeading id="process-title" numeral="IV" className="text-center">
          My Creative Process
        </ChapterHeading>

        <ol className="mt-10 grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-4 md:gap-x-10">
          {steps.map(({ name, art }, index) => (
            <li
              key={name}
              className={`relative flex flex-col items-center text-center ${index % 2 ? "md:mt-10" : ""}`}
            >
              <DrawSvg
                viewBox="0 0 120 120"
                className="h-28 w-28 overflow-visible sm:h-36 sm:w-36"
                triggerSelector="li"
                delay={index * 0.12}
                duration={1.1}
                stagger={0.09}
              >
                {art}
              </DrawSvg>
              <Reveal delay={0.25 + index * 0.12}>
                <p className="mt-2 font-hand text-3xl leading-none text-wax">{index + 1}</p>
                <h3 className="text-4xl text-ink sm:text-5xl">{name}</h3>
              </Reveal>
              {index < steps.length - 1 && (
                <DrawSvg
                  viewBox="0 0 60 30"
                  className="absolute -right-10 top-12 hidden h-8 w-14 overflow-visible lg:block"
                  triggerSelector="li"
                  delay={0.7 + index * 0.12}
                  duration={0.7}
                >
                  <Line d="M4 21 C18 5 38 3 54 15" w={1.9} />
                  <Line d="M44 7 L55 16 L43 24" w={1.9} />
                </DrawSvg>
              )}
            </li>
          ))}
        </ol>
      </div>
      <ThreadMark side="right" />
    </section>
  );
}
