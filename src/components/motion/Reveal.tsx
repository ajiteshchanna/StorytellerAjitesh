/*
 * Fades and lifts its content into place once, as it scrolls into view. Drawn by the server
 * and moved by CSS (see "Scroll motion" in globals.css); MotionObserver says when it is time.
 */
import type { CSSProperties } from "react";

interface RevealProps {
  as?: React.ElementType;
  className?: string;
  children: React.ReactNode;
  /** Seconds before the motion starts, for staggering siblings. */
  delay?: number;
  y?: number;
}

export function Reveal({ as: Tag = "div", className, children, delay = 0, y = 26 }: RevealProps) {
  const style = { "--d": `${delay}s`, "--y": `${y}px` } as CSSProperties;
  return (
    <Tag data-reveal="" style={style} className={className}>
      {children}
    </Tag>
  );
}
