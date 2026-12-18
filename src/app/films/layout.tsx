import "./archive.css";

/* Phase 4: the Cinematic Archive. Its styles are imported here, so only /films routes carry them. */
export default function FilmsLayout({ children }: LayoutProps<"/films">) {
  return <div className="archive">{children}</div>;
}
