import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PagePlaceholder } from "@/components/ui/PagePlaceholder";
import { getWriting, getWritings, hasPage } from "@/content";

// Only published slugs exist; anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return getWritings()
    .filter(hasPage)
    .map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/writings/[slug]">): Promise<Metadata> {
  const writing = getWriting((await params).slug);
  return { title: writing?.title };
}

export default async function WritingPage({ params }: PageProps<"/writings/[slug]">) {
  const writing = getWriting((await params).slug);
  if (!writing || !hasPage(writing)) notFound();

  return <PagePlaceholder title={writing.title} route={`/writings/${writing.slug}`} />;
}
