import type { Metadata } from "next";
import { CreativeLab } from "@/components/home/CreativeLab";
import { CreativeProcess } from "@/components/home/CreativeProcess";
import { FinalSignature } from "@/components/home/FinalSignature";
import { InkToFrames } from "@/components/home/InkToFrames";
import { Journey } from "@/components/home/Journey";
import { Opening } from "@/components/home/Opening";
import { StoriesInWords } from "@/components/home/StoriesInWords";
import { Storyteller } from "@/components/home/Storyteller";
import { InkThread } from "@/components/motion/InkThread";
import { MotionMark } from "@/components/motion/MotionObserver";
import { ThreadMark } from "@/components/motion/ThreadMark";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: { absolute: `${site.name} | ${site.brand}` },
  description: `${site.tagline} ${site.identity}`,
};

export default function HomePage() {
  return (
    <>
      {/* Without script the small scroll motions would stay hidden: show them as they are. */}
      <noscript>
        <style>{`[data-reveal],[data-seal]{opacity:1!important;transform:none!important;animation:none!important}[data-draw],[data-underline] path{stroke-dashoffset:0!important;animation:none!important}[data-fade]{opacity:1!important;animation:none!important}[data-film]{clip-path:none!important;animation:none!important}`}</style>
      </noscript>
      <Opening />
      {/* One line of ink runs from the scroll cue to the seal, behind every chapter. */}
      {/* MotionMark follows each chapter and starts its small scroll motions. The chapters are not
          wrapped in Suspense: React would then hydrate them one by one, and MotionMark could change
          an element before React had reached it. (Measured: Suspense made no difference to speed.) */}
      <InkThread>
        <ThreadMark side="here" />
        <Storyteller />
        <MotionMark />
        <InkToFrames />
        <MotionMark />
        <StoriesInWords />
        <MotionMark />
        <CreativeProcess />
        <MotionMark />
        <CreativeLab />
        <MotionMark />
        <Journey />
        <MotionMark />
        <FinalSignature />
        <MotionMark />
      </InkThread>
    </>
  );
}
