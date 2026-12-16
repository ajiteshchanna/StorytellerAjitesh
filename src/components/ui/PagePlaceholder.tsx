interface PagePlaceholderProps {
  title: string;
  route: string;
  children?: React.ReactNode;
}

/* Temporary Phase 0 scaffold; each page replaces it in a later phase. */
export function PagePlaceholder({ title, route, children }: PagePlaceholderProps) {
  return (
    <section className="page-container py-16">
      <p className="font-hand text-2xl text-wax">{route}</p>
      <h1 className="mt-2 text-5xl text-ink sm:text-6xl">{title}</h1>
      <p className="mt-6 text-secondary">This page is not yet written.</p>
      {children}
    </section>
  );
}
