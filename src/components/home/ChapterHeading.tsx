/* The opening of every chapter: a handwritten chapter number over a large serif title. */
interface ChapterHeadingProps {
  id: string;
  numeral: string;
  children: React.ReactNode;
  className?: string;
  /** Title size; the chapters vary, so that the page does not read as one template. */
  size?: "lg" | "xl";
}

export function ChapterHeading({ id, numeral, children, className = "", size = "lg" }: ChapterHeadingProps) {
  return (
    <div className={className}>
      <p className="font-hand text-2xl text-wax sm:text-3xl">Chapter {numeral}</p>
      <h2
        id={id}
        className={`mt-1 text-ink ${size === "xl" ? "text-6xl sm:text-7xl md:text-8xl" : "text-5xl sm:text-6xl md:text-7xl"}`}
      >
        {children}
      </h2>
    </div>
  );
}
