# Phase 4 Report: The Cinematic Archive

Status: implemented and verified; awaiting visual approval. Not committed or deployed. Phase 5 not started.

## What was built
- `/films`: the parchment opening "From Ink to Frames" (torn paper, quill, books, compass, sketch) and the dark leather "The Screening Room" with the five real films as aged photographic cards with brass clips. Three-plus-two arrangement from 1024 px; two columns with a centred fifth from 640 px; one column below. Each card has **Watch Film** (the approved external link, new tab) and **Explore**. Hover and keyboard focus lift and straighten the card and relax the sepia (CSS only).
- `/films/[slug]` for all five: leather hero with the real artwork on a clipped print, title, Watch Film, Return to Archive, a parchment section, Previous and Next Film (the list loops: the first film's previous is the last), and Return to Archive again.
- **About the Film** and **Behind the Frames** render only when `logline`/`synopsis` or `credits`/`stills` exist. None exist, so neither shows today; the parchment section instead says where to watch (the platform from the approved link). No invented text.
- Handwritten notes use only known facts ("5 films, kept on file", the platform name).

## Technical notes
- Files: `src/app/films/{layout.tsx,archive.css,page.tsx,[slug]/page.tsx}`, `src/components/archive/{FilmCard,Prop}.tsx`. All server components: no new client JavaScript, no animation library; works without JavaScript.
- Styling is scoped with `.archive` and `arc-` prefixes, and the CSS is imported only by the films layout. No homepage, header or footer file changed.
- Reduced motion: transitions, hover lift and image zoom are disabled.
- Contrast: text on parchment about 9:1, brass on leather about 8:1. Lighthouse accessibility is 100 on every run.
- Decorative props are hidden on small screens (some below 1280 px) so text keeps its room.

## Asset changes
See the Phase 4 table in [ASSET_MANIFEST.md](ASSET_MANIFEST.md). About 30 MB of supplied PNGs became about 1.6 MB of WebP with alpha kept. Originals are in `design/cinematic-originals/`. Two files named `.webp` were really PNGs. The binoculars and compass had an opaque brown halo (not transparency); it was removed by texture masking, which leaves a few small flecks. Scripts: `process-cinematic.mjs`, `cutout-halo.mjs`.

## Verification
- `npm run check` (lint, types, build): passes with no warnings. All five film routes are statically generated; unknown slugs return 404.
- `scripts/verify-archive.mjs`: six routes at 360, 390, 768, 1280 and 1440 px in Edge: all HTTP 200, no horizontal overflow, no console errors, no broken images. Full-page screenshots (1440, 768, 390) in `design/archive/`.
- External links: all five return HTTP 200. Instagram answers 200 for any reel (login wall), so this shows reachability, not that each reel is public.
- Lighthouse, standard profiles, median of 3, production build (`design/archive/lighthouse-*`):

| Page | Mobile perf | Desktop perf | A11y / BP / SEO | Mobile LCP | Mobile TBT | CLS |
| ---- | ----------- | ------------ | --------------- | ---------- | ---------- | --- |
| `/films` | 89 | 98 | 100 / 100 / 100 | 3.8 s | 20 ms | 0.0003 |
| `/films/alone` | 91 | 100 | 100 / 100 / 100 | 3.5 s | 26 ms | 0.0004 |

## Limitations
- The approved design reference was not available to me as a file, so the look is built from the written brief. Please compare with the reference and say what to adjust.
- `/films` mobile performance is 89, one point under 90, due to LCP on the throttled profile (large first card image and leather background). Not tuned, as performance work is parked for Phase 8.
- Landscape cards crop the portrait poster of The Man Who Believed to 4:3; its film page shows it whole.
- On very wide screens the 1200 px leather is stretched and soft (darkened to hide it).
- On phones the opening uses a flat parchment sheet, since the torn-edge image would squash.
- The cream header and footer are unchanged, so they frame the dark archive.
- The Phase 8 technical debt (homepage mobile performance) is retained as documented.
- Not tested: real devices, Safari, Firefox.

---

# Phase 4.1: Visual refinement

Status: implemented and verified; awaiting visual approval. Not committed or deployed. Phase 5 not started. This section supersedes the Phase 4 description, verification table and limitations above where they differ.

## What changed
- **Environment.** The white page is gone on `/films` routes: the body takes dark leather, and the shared header and footer are restyled to match (leather bar with a brass hairline, handwritten nav links, burgundy current-page underline, a brass reading-progress line, a leather mobile menu). This is done by CSS in `archive.css` gated on `body:has(.archive)`; the header and footer components and the homepage are unchanged, and navigation works without JavaScript.
- **Opening.** The parchment is now a full-width sheet torn along both edges and laid across the leather, with the title in expressive handwriting (Caveat bold, tilted, two lines, the second in burgundy) and a pen-drawn underline that draws itself once (static with reduced motion). The sketch (clipped), quill and inkwell, books and compass sit on top and overlap its edges; reel, camera and binoculars sit in the Screening Room.
- **Torn transitions.** Procedural vector masks (`public/assets/cinematic/edges/*.svg`, about 2.5 KB each, made by `scripts/make-torn-edges.mjs`) give the parchment ragged top and bottom edges with a shadow cast on the layer beneath. Used between the opening and the Screening Room, and between the film hero and the parchment section, and at the foot of the film page. Three different edges are used, so none repeat.
- **Screening Room.** Darker leather with a burgundy glow. The content width is 92 rem (cards about 440 px each at 1440 px, up from 340). The three-plus-two arrangement is kept, with a slight hand-set stagger. **Each poster is shown whole, never cropped or stretched** (`object-fit: contain` on a dark mat; the portrait poster is therefore pillarboxed). Handwritten "No. 01" to "No. 05" labels. Each card has its own tilt, one of three ragged outlines, a second sheet of paper turned beneath it, and a different paper-grain position. **Watch Film** is a textured deep-burgundy button; **Explore** is a handwritten link with a pen-drawn underline.
- **Film pages.** A rebuilt hero: the real artwork pinned whole on a torn print with a clip, over a warmed, softened copy of the same artwork dissolved into the leather (readability kept by a dark vignette and a text shadow). Large serif title, handwritten underline, one burgundy Watch Film button with the platform written by hand. The redundant "Watch it here" title and second Watch Film button are removed. The parchment is torn from the leather; Previous and Next Film are torn slips either side of the existing AC wax seal (`stationery/seal.png`), with the seal first on phones; Return to Archive is at the top and bottom. About the Film and Behind the Frames still render only when genuine content exists (none does).

## Constraints kept
Homepage untouched (`git status` shows no change to any homepage file). No invented descriptions, credits or behind-the-scenes content. Supplied assets reused, not regenerated; only vector edge masks were added. No client JavaScript added, no animation library. Reduced motion disables all transitions and the underline animation. Phase 8 technical debt is retained.

## Verification
- `npm run check`: lint, types and build pass, no warnings.
- `scripts/verify-archive.mjs`: six routes at 360, 390, 768, 1280 and 1440 px: all 200, no horizontal overflow, no console errors, no broken images. Screenshots in `design/archive/` (`films-*`, `film-*`, `menu-open-390-nojs.png`). The page and mobile menu were also checked with JavaScript disabled.
- External links: all five return 200 (Instagram's 200 is its login wall, so reachability only).
- Lighthouse, standard profiles (`design/archive/lighthouse-*`):

| Page | Mobile perf (median) | Desktop perf (median of 3) | A11y / BP / SEO | Mobile LCP | Mobile TBT | CLS |
| ---- | -------------------- | -------------------------- | --------------- | ---------- | ---------- | --- |
| `/films` | 84 (5 runs; one extra run scored 53 with 2.1 s TBT, host noise) | 99 | 100 / 100 / 100 | 4.6 s | 24 ms | 0.04 desktop, 0.004 mobile |
| `/films/alone` | 100 | 100 | 100 / 100 / 100 | 1.5 s | 26 ms | 0.008 |

## Limitations
- `/films` mobile performance fell from 89 to 84 (LCP 4.6 s on the throttled profile) because the page now loads more imagery (props, leather, parchment, edges). Deliberately not optimised; deferred to Phase 8.
- CLS on `/films` desktop was 0.147 on the first build, caused by the handwriting title re-wrapping as its font loaded. Fixed by keeping the title lines unwrapped from 1024 px; it is now 0.04 to 0.06. Some residual shift remains while fonts load.
- The portrait poster of The Man Who Believed is shown whole, so it is small in its card; the film page shows it large.
- The approved design reference was still not available as a file; the look follows the written brief.
- The binoculars and compass cutouts retain a few small flecks (see the asset manifest).
- The Caveat font is the only handwriting face in the project; the title is "expressive" within it, not a bespoke lettering.
- Not tested: real devices, Safari, Firefox. CSS `mask` (used for torn edges) needs a current browser; older ones would show straight edges.

---

# Phase 4.2: Final visual polish

Status: implemented and verified; awaiting final visual approval. Not committed or deployed. Phase 5 not started. Only the targeted refinements below were made.

## Changes
1. **Opening typography.** The brush-style Caveat bold heading is replaced by **Instrument Serif italic**, already part of the project and preloaded: a thin, flowing, calligraphic hand with no new font dependency. Composition, burgundy second line, tilt and the self-drawing underline are unchanged. (Caveat at weight 400 was compared; it read as casual handwriting rather than calligraphy.) A side benefit: the title no longer waits for the handwriting font, so it cannot reflow.
2. **Copy.** "5 films, kept on file." is now "A collection of visual stories — where ink finds its way to the screen."
3. **The Man Who Believed.** No landscape still exists among the supplied assets (the source `the-man-who-believed.jpg` and the site copy are both 901 × 1600), so a portrait-aware card is used: the whole poster stands on the left of the print at about half its width, and the title, platform note and buttons sit beside it. No dark mat, no cropping, no distortion; the card keeps its natural height instead of stretching to its row. The other four cards, and the three-plus-two arrangement, are unchanged. On phones the same two-column print is used.
4. **Film-page backdrop.** The softened artwork behind the hero is stronger (opacity 0.40 to 0.62). Title readability is kept by the dark vignette and text shadow; the poster, navigation, parchment transitions and wax seal are untouched.
5. **Next.js issue indicator.** Investigated in `next dev` with Edge on `/films` and three film pages at 1440 and 390 px. **There were no hydration errors or mismatches.** The warnings that feed the indicator came from my backdrop image: (a) `quality={50}`, which is not in `images.qualities` [75, 92], and (b) Next flagging that image as the Largest Contentful Paint while lazy. Fixed at the source by using the default quality and `loading="eager"` with `fetchPriority="low"`. After the fix the dev console is clean on all four routes at both widths. No warnings were suppressed and the Next config is unchanged.

## Verification
- `npm run check`: lint, types and build pass, no warnings.
- `scripts/verify-archive.mjs`: six routes at 360, 390, 768, 1280 and 1440 px: all 200, no overflow, no console errors, no broken images; all five external links return 200 (Instagram's 200 is its login wall, so reachability only). Screenshots refreshed in `design/archive/` (`films-*`, `film-*` at 1440, 768 and 390).
- Reduced motion (the underline animation and all transitions are off) and no-JavaScript behaviour are unchanged: the pages are server-rendered with no new client code.
- Lighthouse, standard profiles, medians (`design/archive/lighthouse-*`):

| Page | Mobile perf | Desktop perf | A11y / BP / SEO | Mobile LCP | Mobile TBT | CLS |
| ---- | ----------- | ------------ | --------------- | ---------- | ---------- | --- |
| `/films` (5 mobile runs) | 84 | 99 | 100 / 100 / 100 | 4.5 s | 23 ms | 0.019 mobile, 0.044 desktop |
| `/films/the-man-who-believed` (3 runs) | 92 | 100 | 100 / 100 / 100 | 3.3 s | 18 ms | 0.008 |

## Remaining performance debt (Phase 8)
- `/films` mobile performance is 84, short of 90, because LCP is 4.5 s on the throttled profile: the page loads the leather, parchment, five posters and the props. Candidate fixes for Phase 8: smaller or fewer props on phones, lower-resolution leather and parchment textures, and a preloaded first-card image.
- This sits alongside the homepage debt already listed (mobile performance 75, TBT 1,228 ms). The film pages do meet the 90 target on mobile.
- Mobile scores on this machine are noisy (one `/films` run in Phase 4.1 scored 53 with a 2.1 s TBT; five more scored 83 to 84), so Phase 8 should re-measure on other hardware.

## Remaining limitations
- Not tested on real devices, Safari or Firefox. CSS `mask` (torn edges) needs a current browser.
- The approved design reference was never supplied as a file; the look follows the written brief.
- The binoculars and compass cutouts retain a few small flecks.

---

# Phase 4 final: approval, hydration investigation and freeze

**Status: Phase 4 is complete, visually approved for desktop, and frozen.** The Cinematic Archive (`/films`, `/films/[slug]`, `src/app/films/archive.css`, `src/components/archive/*`, the processed assets under `public/assets/cinematic/`) is not to be redesigned or changed without explicit approval. Mobile visual review is not a stated approval; mobile layouts were verified at 360, 390 and 768 px (see above).

## Hydration warning from a manual browser recording
- **Report:** React warned of unexpected HTML attributes `webcrx=""` and `webcrx-bridged=""` at `src/app/layout.tsx:19`. Line 19 is the `<html>` element.
- **Verdict: extension-induced, not an application defect.** Neither attribute exists anywhere in `src` (the only mentions are in our own `scripts/check-hydration.mjs`, which looks for them). They are attached to `<html>` by a browser extension before React hydrates, so the server HTML and the client's view of the root differ.
- **Evidence** (`next dev`, Microsoft Edge launched with a fresh profile and no extensions):
  - **Clean context, direct loads** of `/`, `/films`, `/films/the-man-who-believed`, `/films/chai-ki-tapri` and `/writings`, then **client-side navigation** Home to Films to an individual film (Explore) to the next film (Next Film link) to Writings to Home: **0 console warnings or errors, 0 hydration messages.**
  - **Positive control:** the same run with only `webcrx` and `webcrx-bridged` set on `<html>` before hydration (a test script, not application code) produced React's "A tree hydrated but some attributes of the server rendered HTML didn't match the client properties" warning. So those two attributes alone reproduce the report.
  - The existing `scripts/check-hydration.mjs` (clean browser, `/`, `/manuscript-lab`, `/calibration`, `/about`, with and without reduced motion) also reports no attributes added to `<html>` or `<body>` and no hydration messages.
- **Action:** none in application code. `suppressHydrationWarning` was deliberately **not** added: it would hide real mismatches, and the warning cannot occur for visitors without that extension. To reproduce it, test in a profile without extensions; it appears only in development builds.
- Caveat: I could not run the visitor's own extension, so the attribution rests on the attribute names (the `webcrx` prefix is not React or Next.js), the exact reproduction with injected attributes, and the clean result.

## Final verification at freeze
- `npm run check` (lint, types, production build): passes with no warnings.
- Archive verification and Lighthouse results are those of Phase 4.2 above; no application code changed after them.

## Technical debt carried to Phase 8 (unchanged)
- Homepage mobile Lighthouse performance 75 (target 90 or more) and mobile TBT 1,228 ms (target 200 ms or less); bimodal mobile scores.
- Archive `/films` mobile performance 84 and LCP 4.5 s (textures, props, five posters); film pages 92 to 100. Candidate fixes are listed in the Phase 4.2 section.
- Real-device and cross-browser testing (including `content-visibility` and CSS `mask` for the torn edges) and the Phase 8 QA checklist.
