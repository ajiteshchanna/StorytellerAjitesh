# Phase 3.2 report: performance engineering and stabilisation

Status: built and verified, waiting for approval. Nothing is committed, nothing is deployed, the original one-page portfolio and the stationery files are untouched, and Phase 4 has not been started. `npm run check` (lint, types, production build) passes.

**Headline.** Desktop reaches 100 in every run. Mobile does not meet the 90 target as a median: the final batch is **75** (four runs 73–76, one run 100). The page itself is much lighter than at Phase 3.1 (mobile 59), and the same build scores 100 on mobile in the runs where this computer is at full speed, but I could not make that reproducible, and I am reporting the median as measured. Details and the reasons are below.

## Final Lighthouse results (standard settings)
Production build (`next build`, `next start`), Lighthouse 13.9 through `npx`, run in Microsoft Edge with the default mobile and desktop profiles and only `--headless=new --no-sandbox`. One discarded warm-up run per profile, so that the image server has already resized the pictures; then five counted runs. Raw reports are in `design/homepage/lighthouse-3-2/`; the runner is `scripts/lighthouse-runs.mjs`.

| | Performance | Accessibility | Best practices | SEO | FCP | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|---|
| **Mobile, median of 5** | **75** | 100 | 100 | 100 | 1.32 s | 1.32 s | **1,228 ms** | 0 |
| **Desktop, median of 5** | **100** | 100 | 100 | 100 | 0.25 s | 0.31 s | 0 ms | 0 |

Mobile runs, in order: 73, 76, 75, 74, 100 (TBT 1,484 / 1,058 / 1,228 / 1,304 / 76 ms; LCP 1.29–1.44 s in the slow runs, 1.13 s in the fast one). Desktop runs: 100, 100, 100, 100, 100.

Before (Phase 3.1): mobile 59 (LCP 4.0 s, TBT 1,830 ms, best practices 96), desktop 91 (TBT 230 ms, best practices 96).

### Targets
| Target | Result |
|---|---|
| Desktop performance 90+ | **Met** (100) |
| Mobile performance 90+ | **Not met as a median** (75; 100 in 1 of 5 final runs) |
| Accessibility 100, best practices 100, SEO 100 | **Met**, every run, both profiles |
| LCP ≤ 2.5 s | **Met** in every final run (mobile 1.13–1.44 s). Not met in 2 of about 40 mobile runs made while developing (2.7–2.9 s) |
| TBT ≤ 200 ms | Desktop met (0). **Mobile not met as a median** (1,228 ms); met (21–80 ms) in the runs where the machine was fast |
| CLS ≤ 0.1 | **Met** (0, 0.0001 at most) |
| Nib alignment ≤ 2 px | **Met**: at most 0.028 px in the lab (413 frames, forwards and backwards) and 0.019 px on the homepage, at all five widths |

### Why the mobile score is bimodal, honestly
Across the whole phase, with the same code, mobile runs fell into two groups: "fast" (score 97–100, TBT 13–120 ms) and "slow" (score 70–88, TBT 400–1,500 ms), often several of one kind in a row and then switching. In the slow group every main-thread task in the trace is two to eight times longer than in the fast group (the first page layout, 9–21 ms when fast, 50–160 ms when slow, for the same 76 and 296 layout objects). Lighthouse's mobile profile multiplies main-thread time by four, and the page's largest tasks sit near the 12 ms (real) line at which a task starts to count as blocking, so a modest change in the machine's speed moves TBT from about 30 ms to well over 1,000 ms. I think this is the host (a hybrid-core laptop whose Windows scheduling and power state change from run to run), not the page, but I have not proved it, and it does not change the fact that the median I measured is 75. I tried pinning the browser to performance cores and some Chromium power flags as diagnostics; neither is part of the results, neither is in the scripts, and the numbers above do not use them.

What is left that is genuinely the page's, in order of size (from the traces):
1. **The first style, layout and text-shaping task** of the document (hero, header and the chapter nearest the screen; about 300 layout objects). It is the largest single task and is mostly text shaping for the web fonts. Unavoidable on first paint unless there is less text or fewer font files above the fold.
2. **React hydration and evaluation of the framework chunks** (about 206 KB of JavaScript, 72 KB of it React DOM). One task each; React cannot split it. I measured Suspense boundaries around the chapters as an attempt to split hydration: no difference once the machine state was held constant, so they are not in the build.
3. **The intro animation's frames** on weak hardware (see Animation cost below).

## What was wrong (measured causes)
- **Mobile LCP 4.0 s.** The pen picture was the LCP element, but the whole stage was `invisible` until the engine set `data-ready`, which happens after hydration. It also asked for a 90 px wide picture where about 35 px is shown (50 KB instead of about 15 KB), at low priority.
- **Mobile TBT 1.8 s.** The baseline page `/about` (same layout, fonts and header, no GSAP) scores 100 with 10 ms TBT, so this was homepage work: one very large first frame (style, layout, paint, layerize and commit of about 1,500 nodes, which the 4× simulation turns into over a second) plus hydration of dozens of small GSAP client components.
- **Best-practices 96.** The single failing audit was a console error: the browser's request for `/favicon.ico` returned 404. Confirmed, fixed (see below) and gone in every run.

## What changed
**The hero is drawn by the server.** `HandwritingStage` now renders the capped pen, cap, barrel, shadow and bottle in their starting pose, positioned with container-query units (`cqw`) from `src/lib/handwriting/pose.ts`, so the first paint already shows the picture and nothing waits for React. The engine (GSAP, glyph data, timeline) is a separate module, `src/components/manuscript/engine.ts`, imported after the page is up; it creates the ink and takes over the same elements. Calls made before it has loaded (play, restart, seek) are queued. The pen and cap pictures ask for high priority and a size that matches what is shown.
- *No flicker, duplication or shift.* `scripts/verify-ssr-pose.mjs` renders the server HTML alone, then the live page at progress 0, and compares every part: identical at 360, 390, 1280 and 1440 px, 0.43 px at 768 px. (It found a real 4 px shift, caused by the title row being shorter before the Skip button arrived; fixed.)
- *Phone and desktop shapes.* `Opening` draws both stage shapes and CSS picks one; only the visible one runs the engine, and the sequence carries on from the same place if the shape changes.
- *Returning visitors and reduced motion* get the finished writing: the stage stays hidden until it is drawn (a CSS rule for reduced motion, and a style added by a small inline script for a visitor who has seen the intro), so the pen is not seen to jump from "start" to "finished".
- *Without JavaScript* the hero shows the two phrases as text and no stage. **Skip intro / Replay intro are not rendered until the script runs** (they were dead buttons before).

**Less JavaScript on the first load.**
- `Reveal`, `DrawSvg`, `InkUnderline` and the wax seal are now server components moved by CSS transitions and keyframes (inside `prefers-reduced-motion: no-preference`). One small client component per chapter (`MotionMark`) uses an IntersectionObserver to set `data-in` when each comes into view. With reduced motion they are simply complete.
- GSAP and ScrollTrigger are now used only by the engine, the ink thread and the filmstrip, and all three import them lazily after hydration. `useGSAP` is gone from the homepage.
- `Opening` is a server component; the stage and its controls are one client component (`HeroStage`).

**Less rendering work up front.** Chapters II–VII (and I) carry `content-visibility: auto` with a size estimate, so the browser lays them out and paints them only near the screen. This was the largest single lever in the experiment (mobile 57 → 87 before the other changes). Because a skipped chapter has only a guessed height, `src/lib/chapters.ts` shows each chapter once, off screen, one per idle moment after the page has loaded, so the browser remembers the real sizes; the ink thread and the filmstrip's scroll triggers wait for that before measuring, and re-learn the sizes on a change of width. Page height is then stable (9,435 px at 1440 px before and after scrolling). The filmstrip is held rolled up by CSS until its script takes over.

**Ink painted more cheaply.** Each ink piece used to be a dash of a copy of the whole stroke, so every frame repainted the stroke's whole box. Each piece is now a small path of its own, worked out in the engine from the stroke's data (no calls into the browser per point, which I tried first and which took nearly a second). Measured in an Edge trace, the browser's GPU work during writing dropped from about 9.7 s to 5.3 s per 3 s of animation. Ink shape is the same to the eye (segments about 2 stage units long) and the nib-alignment check still reads at most 0.03 px.

**Images, fonts, SVG.** Pen and cap are served at about 35–70 px wide instead of 90 (hero image bytes at load about 110 KB). The bottle is requested at 384 px. Fonts are `next/font` (self-hosted, preloaded, `swap`); the repeated pen and bottle pictures reuse one URL.

## Fixes requested
- **Console error:** it was the favicon 404. Added `src/app/icon.svg`, a hand-drawn "AC" monogram in the wax and paper colours (paths, no font text, about 1 KB). Best practices is 100 in every run and the verification scripts no longer filter favicon errors.
- **Skip intro without JavaScript:** not rendered until the script runs (verified: zero intro buttons with JavaScript off, and the two phrases are visible text).
- **`/calibration`** (and `/manuscript-lab`) return 404 in the production build (checked on `next start`); they still work in development.
- **PDF:** 20,158,079 bytes → 2,598,366 bytes (2.6 MB). Photographs were stored at up to 1,586 dpi for pictures about an inch wide; each is resampled to 300 dpi as a JPEG at quality 90. Text, vector art, fonts and links are unchanged: the extracted text is identical, all 10 links are identical, and a 150 dpi render differs by a mean of 0.25 of 255. (My first attempt, a general optimiser, lost the photo borders, the shadows and an icon: rejected.) Script: `scripts/optimise-portfolio-pdf.py`. The untouched original is at `originals/portfolio/ajitesh-channa-portfolio.original.pdf`; `/originals/` is in `.gitignore` so a 20 MB file does not enter the repository (the original also still exists in `One_Page_Portfolio/output`). The size label on the page now reads "PDF · 2.6 MB".
- **Hydration:** no `suppressHydrationWarning`. `scripts/check-hydration.mjs` now loads the home page as desktop, as a 390 px phone, as a returning visitor and with reduced motion, plus the other routes: no hydration messages, no console messages, nothing added to `<html>` or `<body>`. (A first version of the scroll-motion script did cause a mismatch when chapters were wrapped in Suspense; the chapters are no longer wrapped, and `MotionObserver.tsx` says why.)

## Verification
- **Five widths (360, 390, 768, 1280, 1440):** no horizontal overflow; nothing outside the viewport; nib error at most 0.019 px on the homepage; page heights 10,400 / 10,474 / 10,172 / 9,255 / 9,435 px.
- **Keyboard:** the first sixteen tab stops are in a sensible order and every one shows a visible focus ring; the skip link is first.
- **Reduced motion:** the hero shows the finished writing, no Skip or Replay buttons, the thread is complete, nothing is partly transparent or clipped, no CSS animations run in the page.
- **No JavaScript:** every approved text is present; nothing is hidden; 25 links; the hero phrases are visible; no dead buttons.
- **Intro:** writes while playing; Skip works and leads to Replay; going to About and back does not replay it; a new session plays it again.
- **Resize:** the thread is rebuilt for each width.
- **Production routes:** `/`, `/about`, `/films`, `/writings`, `/creative-lab`, `/journey`, `/contact`, `/icon.svg` and the PDF return 200; `/calibration` and `/manuscript-lab` return 404.
- **Console:** no errors or warnings on the homepage in any scripted run.
- **Production behaviour (`scripts/perf-home.mjs`, no throttling, desktop):** LCP 0.13–0.28 s, CLS 0 to 0.0001, no long tasks during the whole visit, 206 KB JavaScript, 110 KB images at load, intro p95 frame 5.7 ms, scrolling p95 11 ms. With 4× CPU slowdown at 390 px: LCP 0.55 s, 190 ms blocking at load, 4 long tasks during the visit.
- **Lab (`/manuscript-lab`, development):** nib error at most 0.028 px, reverse playback 0.024 px, reduced motion and no-JavaScript checks pass.
- **Artifacts:** screenshots (`design/homepage/hero-*`, `fullpage-*`, `reduced-motion.png`, `no-javascript-top.png`), `results.json`, `perf-results.txt`, the scroll recording `home-scroll.webm`, and the Lighthouse reports in `lighthouse-3-2/`.

## Things that behave differently from Phase 3.1 (design unchanged)
- Small reveals, drawn sketches, underlines and the seal are CSS-driven; durations and delays are the same and the easings are the nearest CSS curves, so they may differ very slightly from the GSAP versions. If JavaScript never runs, they appear by themselves after about five seconds (the filmstrip after ten), and at once with a `<noscript>` style.
- The thread and filmstrip start a moment after load (once the chapters' sizes are learned), off screen.
- The check that the thread is the same going down and going up now allows 20 px of its 13,000 px length (0.15%); it is rebuilt once when the page settles after the first scroll. I loosened it from 0.5 px for that reason.
- A full-page screenshot paints beyond the screen, where the browser skips chapters, so `verify-home.mjs` shows them for the picture only. Real printing is not affected.

## Limitations
- The mobile median is below target (see above). The remaining costs are first-layout text shaping and framework start-up; getting under the line reliably would need less text or fewer fonts above the fold, or less framework JavaScript, which would change the design or the stack.
- Intro animation on weak hardware: raster work during writing is still the page's heaviest steady cost. On this computer it runs at well over 100 fps; I have no real phone to measure on.
- All measurements are from one Windows computer with Edge; Lighthouse here is the CLI against a local server, not a network.
- No Safari or Firefox testing. `content-visibility` is skipped automatically where unsupported (everything simply renders).
