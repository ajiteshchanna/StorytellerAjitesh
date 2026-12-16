import type { MDXComponents } from "mdx/types";

/* Element overrides for MDX. Editorial styling arrives with the writing pages. */
const components: MDXComponents = {};

export function useMDXComponents(): MDXComponents {
  return components;
}
