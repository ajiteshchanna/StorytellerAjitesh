/*
 * TEMPORARY: visual check of the stationery calibration. Development only.
 * Delete this folder once the pen is in use.
 */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { stationery, type Point } from "@/config/stationery";

export const metadata: Metadata = { title: "Stationery calibration", robots: { index: false } };

const { pen, cap, bottle, seal } = stationery;
const MARK = "#d6006c"; // Deliberately outside the palette, so markers stand out.
const ANGLES = [0, 20, pen.writingAngle, 60];

function Anchor({ at, label, size = 22 }: { at: Point; label: string; size?: number }) {
  return (
    <g stroke={MARK} strokeWidth={size / 7} fill="none">
      <circle cx={at.x} cy={at.y} r={size} />
      <path d={`M${at.x - size * 2} ${at.y}h${size * 4}M${at.x} ${at.y - size * 2}v${size * 4}`} />
      <text x={at.x + size * 1.4} y={at.y - size * 0.6} fill={MARK} stroke="none" fontSize={36}>
        {label} {at.x},{at.y}
      </text>
    </g>
  );
}

function Picture({ asset }: { asset: { src: string; width: number; height: number } }) {
  return <image href={asset.src} width={asset.width} height={asset.height} />;
}

function Frame({ asset }: { asset: { width: number; height: number } }) {
  return (
    <rect
      width={asset.width}
      height={asset.height}
      fill="none"
      stroke="#6c675d"
      strokeDasharray="12 12"
      strokeWidth={3}
    />
  );
}

export default function CalibrationPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <section className="page-container space-y-8 py-6">
      <h1 className="text-4xl text-ink">Stationery calibration</h1>

      <svg viewBox="-20 -20 2660 2480" className="w-full" role="img" aria-label="Assets and anchors">
        <g>
          <Frame asset={pen} />
          <Picture asset={pen} />
          <Anchor at={pen.barrelEnd} label="end" />
          <Anchor at={pen.capSeat} label="seat" />
          <Anchor at={pen.nibTip} label="nib" />
        </g>
        <g transform="translate(470 0)">
          <Frame asset={cap} />
          <Picture asset={cap} />
          <Anchor at={cap.rim} label="rim" />
        </g>
        {/* Capped: the pen stands nib up, with the cap lowered to its seat. */}
        <g transform="translate(920 0)">
          <g transform={`rotate(180 ${pen.width / 2} ${pen.height / 2})`}>
            <Picture asset={pen} />
            <g
              transform={`translate(${pen.capSeat.x} ${pen.capSeat.y}) rotate(180) translate(${-cap.rim.x} ${-cap.rim.y})`}
            >
              <Picture asset={cap} />
            </g>
            {/* The barrel again, on top, so that it comes out of the cap's opening. */}
            <clipPath id="barrel">
              <rect width={pen.width} height={pen.capSeat.y + cap.openingDepth} />
            </clipPath>
            <g clipPath="url(#barrel)">
              <Picture asset={pen} />
            </g>
          </g>
          <text x={120} y={2440} fill={MARK} fontSize={36}>
            capped
          </text>
        </g>
        <g transform="translate(1420 0)">
          <Frame asset={bottle} />
          <Picture asset={bottle} />
          <ellipse
            cx={bottle.mouth.x}
            cy={bottle.mouth.y}
            rx={bottle.mouth.width / 2}
            ry={75}
            fill="none"
            stroke={MARK}
            strokeWidth={3}
          />
          <Anchor at={bottle.mouth} label="mouth" />
          <Anchor at={bottle.ink} label="" size={8} />
          <Anchor at={bottle.base} label="base" />
        </g>
        <g transform="translate(1420 1240)">
          <Frame asset={seal} />
          <Picture asset={seal} />
          <ellipse
            cx={seal.centre.x}
            cy={seal.centre.y}
            rx={seal.size.width / 2}
            ry={seal.size.height / 2}
            fill="none"
            stroke={MARK}
            strokeWidth={2}
          />
          <Anchor at={seal.centre} label="centre" />
        </g>
      </svg>

      <h2 className="text-3xl text-ink">Rotation about the nib tip</h2>
      <svg viewBox="0 0 5100 2500" className="w-full" role="img" aria-label="Pen rotation test">
        {ANGLES.map((angle, index) => {
          const tip = { x: 260 + index * 850, y: 2400 };
          return (
            <g key={angle}>
              <path d={`M${tip.x - 220} ${tip.y}h220`} className="ink-stroke" strokeWidth={10} />
              <g transform={`rotate(${angle} ${tip.x} ${tip.y})`}>
                <g transform={`translate(${tip.x - pen.nibTip.x} ${tip.y - pen.nibTip.y})`}>
                  <Picture asset={pen} />
                </g>
              </g>
              <circle cx={tip.x} cy={tip.y} r={14} fill="none" stroke={MARK} strokeWidth={4} />
              <text x={tip.x - 40} y={2480} fill={MARK} fontSize={48}>
                {angle}°
              </text>
            </g>
          );
        })}
      </svg>
    </section>
  );
}
