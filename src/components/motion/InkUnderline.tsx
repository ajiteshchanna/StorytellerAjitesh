/* A word with a hand-drawn ink line under it, drawn once when it scrolls into view (CSS; see MotionObserver). */
export function InkUnderline({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span data-underline="" className={`relative inline-block whitespace-nowrap ${className}`}>
      {children}
      <svg
        aria-hidden="true"
        viewBox="0 0 200 14"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 -bottom-[0.2em] h-[0.34em] w-full overflow-visible"
      >
        <path
          d="M2 8 C34 3 62 12 100 7 S168 4 198 8"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={0}
          strokeWidth={3}
          vectorEffect="non-scaling-stroke"
          className="ink-stroke"
        />
      </svg>
    </span>
  );
}
