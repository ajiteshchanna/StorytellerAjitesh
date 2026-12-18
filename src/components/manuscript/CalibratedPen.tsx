/*
 * The pen and cap, each with its calibrated anchor as the transform origin. The parent
 * sets `width`, `height` and `transform`; `placeAt` builds that transform.
 */
import Image from "next/image";
import { stationery, type Point } from "@/config/stationery";

const { pen, cap } = stationery;

export const anchors = {
  pen: { x: pen.nibTip.x / pen.width, y: pen.nibTip.y / pen.height },
  cap: { x: cap.rim.x / cap.width, y: cap.rim.y / cap.height },
};

/** Sizes an element to `scale` CSS pixels per asset pixel and puts its anchor on `at`. */
export function placeAt(
  element: HTMLElement,
  part: "pen" | "cap",
  at: Point,
  angle: number,
  scale: number,
) {
  const asset = stationery[part];
  const width = asset.width * scale;
  const height = asset.height * scale;
  element.style.width = `${width}px`;
  element.style.height = `${height}px`;
  element.style.transform = `translate3d(${at.x - width * anchors[part].x}px, ${at.y - height * anchors[part].y}px, 0) rotate(${angle}deg)`;
}

interface PartProps {
  ref?: React.Ref<HTMLDivElement>;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

function Part({ part, ref, className = "", style, children }: PartProps & { part: "pen" | "cap" }) {
  const asset = stationery[part];
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none absolute left-0 top-0 will-change-transform ${className}`}
      style={{ transformOrigin: `${anchors[part].x * 100}% ${anchors[part].y * 100}%`, ...style }}
    >
      <Image
        src={asset.src}
        width={asset.width}
        height={asset.height}
        alt=""
        quality={92}
        sizes="(min-width: 640px) 72px, 36px"
        loading="eager"
        fetchPriority="high" /* The hero's picture: ask for it first. */
        draggable={false}
        className="block h-full w-full max-w-none"
      />
      {children}
    </div>
  );
}

export const CalibratedPen = (props: PartProps) => <Part part="pen" {...props} />;
export const CalibratedCap = (props: PartProps) => <Part part="cap" {...props} />;
