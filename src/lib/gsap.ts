/*
 * GSAP and its one plugin, registered once. Only the ink thread and the filmstrip use it, and
 * they import this lazily (`import("@/lib/gsap")`) so that it is not part of the first load.
 */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

/** Every scroll-triggered motion on the page runs only under this query. */
export const MOTION_OK = "(prefers-reduced-motion: no-preference)";
