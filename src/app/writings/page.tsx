import type { Metadata } from "next";
import Link from "next/link";
import { PagePlaceholder } from "@/components/ui/PagePlaceholder";
import { getWritings, hasPage } from "@/content";

export const metadata: Metadata = { title: "In Words" };

export default function WritingsPage() {
  return (
    <PagePlaceholder title="In Words" route="/writings">
      <ul className="mt-6 space-y-2">
        {getWritings().map((writing) => (
          <li key={writing.slug}>
            {hasPage(writing) ? (
              <Link
                href={`/writings/${writing.slug}`}
                className="text-ink underline underline-offset-4"
              >
                {writing.title}
              </Link>
            ) : (
              writing.title
            )}
          </li>
        ))}
      </ul>
    </PagePlaceholder>
  );
}
