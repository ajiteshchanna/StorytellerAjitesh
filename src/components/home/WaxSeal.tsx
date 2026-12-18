/* The AC wax seal, pressed onto the page once as it scrolls into view (CSS; see MotionObserver). */
import Image from "next/image";
import { ThreadMark } from "@/components/motion/ThreadMark";
import { stationery } from "@/config/stationery";

export function WaxSeal() {
  return (
    <div data-seal-root="" className="relative mx-auto w-48 -rotate-[4deg] sm:w-56">
      <ThreadMark side="here" className="absolute left-1/2 top-[-1.5rem]" />
      <span aria-hidden="true" data-ring className="absolute inset-[6%] rounded-full border border-wax/40 opacity-0" />
      <Image
        data-seal
        src={stationery.seal.src}
        alt="Wax seal stamped with the initials A and C"
        width={stationery.seal.width}
        height={stationery.seal.height}
        sizes="(min-width: 640px) 224px, 192px"
        className="relative block h-auto w-full drop-shadow-[0_12px_14px_rgba(60,20,26,0.3)]"
      />
    </div>
  );
}
