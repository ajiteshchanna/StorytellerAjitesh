/*
 * Content models. Only identifying fields are required, so that no entry
 * ever needs an invented detail to type-check. Omit what is not yet known.
 */

export interface ImageAsset {
  /** Path under /public, e.g. "/assets/films/<slug>/poster.jpg". */
  src: `/assets/${string}`;
  alt: string;
  width: number;
  height: number;
}

interface Entry {
  /** Lowercase, hyphenated; used in URLs. */
  slug: string;
  title: string;
  /** Unpublished entries are never listed or routed. */
  published: boolean;
}

export interface Credit {
  role: string;
  name: string;
}

export interface ExternalLink {
  label: string;
  href: `https://${string}`;
}

export interface VideoSource {
  provider: "youtube" | "vimeo";
  id: string;
}

export interface Film extends Entry {
  year?: number;
  status?: "in-development" | "in-production" | "post-production" | "released";
  logline?: string;
  synopsis?: string;
  credits?: readonly Credit[];
  poster?: ImageAsset;
  stills?: readonly ImageAsset[];
  video?: VideoSource;
  /** Where the film can be watched when it is not an embeddable video. */
  watch?: ExternalLink;
}

interface WritingBase extends Entry {
  /** ISO date, YYYY-MM-DD. */
  date?: string;
  excerpt?: string;
  cover?: ImageAsset;
}

/** Long-form prose is authored in MDX under src/content/writings. */
type MdxLoader = () => Promise<{ default: React.ComponentType }>;

export interface Article extends WritingBase {
  kind: "article";
  /** Omit until the text is here; the title is then listed without a page. */
  body?: MdxLoader;
}

export interface Story extends WritingBase {
  kind: "story";
  /** Omit until the text is here; the title is then listed without a page. */
  body?: MdxLoader;
}

export interface Poem extends WritingBase {
  kind: "poem";
  /** Stanzas of lines, so that line breaks are preserved exactly. */
  stanzas: readonly (readonly string[])[];
}

export type Writing = Article | Story | Poem;

export interface Experiment extends Entry {
  summary?: string;
  status?: "idea" | "in-progress" | "paused" | "complete";
  images?: readonly ImageAsset[];
}

export interface Training {
  title: string;
  institution?: string;
  startYear?: number;
  endYear?: number;
  description?: string;
}

export interface Profile {
  greeting: string;
  introduction: readonly string[];
  portrait: ImageAsset;
  portfolioPdf: `/assets/portfolio/${string}.pdf`;
}

export interface ContactInfo {
  email?: string;
  location?: string;
  socials: readonly (ExternalLink & { handle: string })[];
}
