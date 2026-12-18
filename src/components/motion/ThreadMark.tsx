/*
 * An invisible waypoint for the page's ink thread (see InkThread). Place one wherever the
 * thread should pass: "left" and "right" run down that margin, "here" goes through the
 * mark itself, so give it a position (centre it with the default margins).
 */
export type ThreadSide = "left" | "right" | "here";

export function ThreadMark({ side, className = "" }: { side: ThreadSide; className?: string }) {
  return <span aria-hidden="true" data-thread={side} className={`pointer-events-none mx-auto block h-0 w-0 ${className}`} />;
}
