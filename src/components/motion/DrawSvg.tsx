/*
 * An SVG whose strokes are drawn, one after another, when it scrolls into view. Give each
 * stroked shape `data-draw`, `pathLength={1}` and `strokeDasharray={1}`: without script or
 * with reduced motion the shapes are simply complete. Shapes marked `data-fade` (fills) fade
 * in as the drawing finishes. Drawn by the server and moved by CSS; MotionObserver says when.
 */
import type { CSSProperties } from "react";

interface DrawSvgProps extends React.SVGProps<SVGSVGElement> {
  duration?: number;
  delay?: number;
  stagger?: number;
  /** Element to watch instead of the SVG itself, e.g. a whole list item. */
  triggerSelector?: string;
}

export function DrawSvg({ duration = 1.2, delay = 0, stagger = 0.07, triggerSelector, children, ...svgProps }: DrawSvgProps) {
  const style = { "--dur": `${duration}s`, "--delay": `${delay}s`, "--stagger": `${stagger}s` } as CSSProperties;
  return (
    <svg aria-hidden="true" data-draw-group="" data-trigger={triggerSelector} style={style} {...svgProps}>
      {children}
    </svg>
  );
}
