import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PagePlaceholder } from "@/components/ui/PagePlaceholder";
import { getFilm, getFilms } from "@/content";

// Only published slugs exist; anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return getFilms().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/films/[slug]">): Promise<Metadata> {
  const film = getFilm((await params).slug);
  return { title: film?.title };
}

export default async function FilmPage({ params }: PageProps<"/films/[slug]">) {
  const film = getFilm((await params).slug);
  if (!film) notFound();

  return <PagePlaceholder title={film.title} route={`/films/${film.slug}`} />;
}
