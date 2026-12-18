# Phase 3 report: the homepage (with Phase 3.1 art direction)

Status: Phase 3.1 is built and waiting for visual approval. Nothing is committed for Phase 3 or 3.1, nothing is deployed, and the original one-page portfolio and the stationery files are untouched. `npm run check` (lint, types, production build) passes.

## What the homepage is
`/` holds the Opening and seven chapters, in `src/components/home/`, with shared motion pieces in `src/components/motion/` (Reveal, InkUnderline, DrawSvg, ThreadMark, InkThread), `src/lib/gsap.ts` and the new `src/lib/inView.ts`.

## Phase 3.1: what changed
**Global**
- Section padding is roughly halved (about 56–80 px instead of 96–144 px), so chapters follow each other more closely.
- Sticky header (`SiteHeader`): one fixed height (so nothing shifts under it), a paper background and hairline once scrolled, and a thin ink line along the hairline showing reading progress. Below `md` the links sit in a `<details>` menu that also opens without JavaScript, closes on navigation and on Escape. Anchors and focus land below the header (`scroll-padding-top`).
- Layered paper: a `sheet` (warm paper, grain, soft shadow), `squared` and `ruled` utilities. Shadows stay light.
- The ink thread now has a purpose. It no longer runs the margin everywhere: it is taped through the portrait, lands on the strip of film, runs down the gap between the two kinds of writing like a spine, joins the four lab notes like a string, and ends at the seal. Waypoints that are hidden at a screen size are ignored, so phones use the margin where desktops use the gaps. Straight runs have a larger hand tremor.

**Hero** (engine, calibration and hierarchy unchanged)
- The pen now ends lying on the paper at 74° (78° on portrait), near the writing, with a slightly offset soft shadow, instead of standing on its nib. Changes: `end` in `src/config/handwriting.ts`; `travel()` in `timeline.ts` takes an optional `settle` height (default 0, so every writing frame is identical); the shadow tilt in `HandwritingStage` reduces only for angles above 50° (writing never exceeds 44.4°).
- Buttons share a width and stack full width on phones; the scroll cue is more legible.

**I The Storyteller** The cut-out and ring are gone. The portrait is a photographic print with a white border, a soft shadow, a slight tilt and tape, captioned in handwriting with the name; under it lies a ruled notebook page carrying the three notes, which quote the introduction ("human emotions", "cinema", "mythology"). No blend modes, no mask.

**II From Ink to Frames** (rebuilt)
- Film stock: the page's ink darkened (`--film`, derived from `--ink`), uneven ivory sprocket holes on both rails, hand-punched through a displacement filter, tiny edge print (`▸ 01`, `01A`) and a vignette on each frame for contrast.
- Frames keep their own proportions (poster 9:16, one 3:2, three 16:9) with no cropping, at up to about 830 px wide. The portrait poster sits beside its title inside its window.
- The strip, rails, head and tail are one element unrolled by one scrubbed clip, so borders cannot drift from frames. Each frame then develops from grey as the ink reaches it.
- The hanger-like bell is replaced: the thread lands at 22% of the strip's top edge and spreads along it like ink along a wet edge, and the strip draws back into a thread at 78%.
- Each picture is a link to its approved destination (opens in a new tab). The caption's link is the one for keyboards and screen readers; the picture's link is hidden from both so there are no duplicate tab stops. Hover: the vignette lifts, a paper outline appears and "Watch ↗" is written in; keyboard focus on the caption link does the same. All of it is off with reduced motion.

**III Stories in Words** A typeset page (clipped, roman numerals, full titles, "& more", all from the approved portfolio) for "Articles & Essays", and a punched notebook leaf in handwriting for "Original Fiction". Different papers, tilts and a spine thread between them. No invented text; titles stay unlinked because no writing pages exist.

**IV My Creative Process** Four new hand-drawn notebook sketches (viewfinder and eye with hatching, a thought-cloud with moon and stars, a pen across a line of handwriting, a snapped clapperboard), drawn stroke by stroke. About 25% less height.

**V The Creative Lab** Four different scraps: ruled paper torn along the foot, squared paper torn along the head with three blank storyboard frames, folded kraft paper with two tapes, an index card with a clip. Each note's mark stops differently. No project details, dates or descriptions.

**VI The Journey** Larger dates, clearer titles, small-caps institutions, ink blots on a line drawn in two passes; a vertical line on phones. The mobile line drew in dashes (non-scaling stroke with a normalised dash); fixed.

**VII The Final Signature** Spacing only.

**Performance work found by Lighthouse**
- The stationery was served as three unresized PNGs (about 790 KB). It is now served resized through Next's image optimiser at quality 92 (pen and cap through `next/image`, the bottle through the same URL in its SVG). Image bytes at load fell from about 790 KB to about 110 KB. The files in `public/assets/stationery` are unchanged and the geometry is the same.
- The 40-odd small reveals no longer use one ScrollTrigger each; they wait on a single IntersectionObserver helper (`inView.ts`), which also plays them when the page is opened part-way down.

## Verification
Dev server unless stated; scripts in `scripts/`.
- **Nib alignment on the hero:** 0.008–0.021 px at 360, 390, 768, 1280 and 1440 (target 2 px). Intro 5.9 s on portrait layouts, 7.7 s on landscape.
- **Phase 2 lab, re-run after the engine edit:** nib error 0.014–0.031 px, stray ink 0, order-dependent frames 0, playback and reverse 0.028 px. (The lab's `finished` screenshots changed because the pen now rests flat.)
- **Overflow and clipping:** 0 px overflow and no element outside the viewport at all five widths. No console or page errors.
- **Clean-browser hydration** (`check-hydration.mjs`, `/`, `/manuscript-lab`, `/calibration`, `/about`): no hydration messages, no added attributes, no extension attributes. Nothing was suppressed.
- **Reduced motion:** finished hero, no Skip or Replay, complete thread, no hidden or clipped frames, no CSS animations.
- **No JavaScript:** all text and 25 links present, nothing hidden.
- **Keyboard:** the first stops are the skip link, logo, nav, Skip intro, both calls to action, the scroll cue, then the content; every stop shows focus. Film pictures are not extra stops.
- **Content and links:** one h1; h2 for each chapter; all internal links return 200 (PDF 20,158,079 bytes); external links have `noopener`; no image without alt.
- **Intro:** plays once per browser session, never on in-site navigation, Skip works, Replay appears afterwards.
- **Mouse:** a click on a film picture opens its destination in a new tab (checked for frame 02).

### Lighthouse (production build, Edge headless, `lighthouse` 13.9 run through npx; reports in `design/homepage/lighthouse/`)
| | Performance | Accessibility | Best practices | SEO | FCP | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|---|
| Desktop | 91 | 100 | 96 | 100 | 0.4 s | 0.8 s | 230 ms | 0.01 |
| Mobile | **59** | 100 | 96 | 100 | 1.5 s | 4.0 s | 1,830 ms | 0.003 |

Mobile performance is below the 90 that the plan set for Phase 3. Before the image change the same page scored 50 (LCP 5.3 s, TBT 2,460 ms); after the in-view change a repeat run gave 57, so treat 57–59 as the current figure. What limits it: Lighthouse simulates a mid-range phone on slow 4G, and the hero cannot paint its pen until the handwriting engine has started, so LCP waits on hydration. A profile shows about 400 ms (unthrottled, with profiling overhead) in React hydration and the effects that start inside it, plus about 90 ms in the engine building its stroke paths. These are the next things to cut (see limitations). Best-practices 96: the lost points are one console error, a 404 that is almost certainly the favicon the site does not have yet (the verification script ignores it for the same reason).

### Real-browser timings (`perf-home.mjs`, production build, Intel UHD, 180 Hz display, headed Edge)
This machine was noisy while these ran (other programs open): figures vary a lot between runs, so ranges are given from three runs.
| Viewport | LCP | CLS | TBT at load | Intro playback | Scroll |
|---|---|---|---|---|---|
| 1440×900 | 288–412 ms | 0.008 | 0–58 ms | 165–170 fps | 143–163 fps; worst frame 55–78 ms |
| 1280×720 | 240–260 ms | 0.005 | 17–21 ms | 175 fps | 173–180 fps |
| 390×844, CPU ×4 | 968–1132 ms | 0.005–0.012 | 171–428 ms | 171–176 fps | 122–145 fps |

One run on a busy machine showed 50–110 fps; it is not counted. Transfer at load: about 200 KB of script, 110 KB of images (65 KB on phones), 140 KB of fonts.

## Artifacts (`design/homepage/`)
Full-page screenshots at 1440, 768 and 390 (`fullpage-*.jpg`, taken after the whole page has been scrolled so that every animation is complete), hero PNGs at five widths, `reduced-motion.png`, `no-javascript-top.png`, `home-scroll.webm` (960×540, about 9 MB, recorded on the production build), `results.json`, `lighthouse/`.

## Limitations
- **Mobile Lighthouse performance is 57–59, not 90.** Candidates: start the hero's engine work in smaller pieces, render the hero as a static poster until the engine is ready, cut the number of client components (reveals could be CSS scroll-driven animation where supported), and set up the film and thread triggers after first paint. Not done in this pass.
- Only tested in Edge/Chromium on one Windows machine: not on real phones, Safari, Firefox or a screen reader. The frame hover and ink effects are untested on touch.
- Writing titles are unlinked until writing pages exist; poetry is omitted because none is approved.
- The film strip is tall (images are much larger now); on a laptop one frame fills most of a screen. The ink front at 62% of the screen means the strip below the front is not yet drawn, which is intended.
- Without JavaScript the "Skip intro" button is shown and does nothing (it existed in Phase 3).
- `/calibration` still exists in production (the plan says to remove it once the pen is in use); `/manuscript-lab` is hidden in production.
- The intro replays once per browser session, not once ever.
- Same-year journey entries follow the portfolio's original order.
- The scroll recording is VP9; some viewers cannot play it. Its frames showed a grey band at the bottom in the previous pass; not investigated.
- Film picture links and caption links point to external sites (Instagram, Google Drive) whose availability is outside this project.
