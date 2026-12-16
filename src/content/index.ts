/* The only module pages should use to read collections. */
import { articles } from "./articles";
import { experiments } from "./experiments";
import { films } from "./films";
import { poems } from "./poetry";
import { stories } from "./stories";
import type { Experiment, Film, Writing } from "@/types/content";

function publishedUnique<T extends { slug: string; published: boolean }>(
  collection: string,
  entries: readonly T[],
): readonly T[] {
  const seen = new Set<string>();
  for (const { slug } of entries) {
    if (seen.has(slug)) throw new Error(`Duplicate slug "${slug}" in ${collection}`);
    seen.add(slug);
  }
  return entries.filter((entry) => entry.published);
}

const allFilms: readonly Film[] = publishedUnique("films", films);
// Articles, stories and poems share the /writings/[slug] namespace.
const allWritings: readonly Writing[] = publishedUnique<Writing>("writings", [
  ...articles,
  ...stories,
  ...poems,
]);
const allExperiments: readonly Experiment[] = publishedUnique("experiments", experiments);

export { contact } from "./contact";
export { profile } from "./profile";
export { training } from "./training";

export const getExperiments = () => allExperiments;
export const getFilms = () => allFilms;
export const getFilm = (slug: string) => allFilms.find((film) => film.slug === slug);
export const getWritings = () => allWritings;
/** Only writings whose text is in the project get a page of their own. */
export const hasPage = (writing: Writing) => writing.kind === "poem" || writing.body !== undefined;
export const getWriting = (slug: string) => allWritings.find((writing) => writing.slug === slug);
