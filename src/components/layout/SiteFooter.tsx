import { site } from "@/content/site";

export function SiteFooter() {
  return (
    <footer className="page-container py-8 text-sm text-secondary">
      <p>
        {site.name} · {site.brand}
      </p>
    </footer>
  );
}
