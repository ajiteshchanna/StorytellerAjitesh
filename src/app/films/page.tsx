import type { Metadata } from "next";
import Link from "next/link";
import { PagePlaceholder } from "@/components/ui/PagePlaceholder";
import { getFilms } from "@/content";

export const metadata: Metadata = { title: "In Frames" };

export default function FilmsPage() {
  return (
    <PagePlaceholder title="In Frames" route="/films">
      <ul className="mt-6 space-y-2">
        {getFilms().map(({ slug, title }) => (
          <li key={slug}>
            <Link href={`/films/${slug}`} className="text-ink underline underline-offset-4">
              {title}
            </Link>
          </li>
        ))}
      </ul>
    </PagePlaceholder>
  );
}
