# Phase 2 Report: Fountain Pen Animation Engine

Status: visual refinement pass complete, awaiting approval.

## Try it

```bash
npm run dev
```

Open <http://localhost:3000/manuscript-lab>. A recording is in
[design/manuscript-lab/demo.webm](design/manuscript-lab/demo.webm) (one full playback, then
five seconds of reverse, at the introduction pace), with screenshots beside it.

## What was built

| Part | File |
| ---- | ---- |
| Hand-drawn single-line letters | `src/lib/handwriting/glyphs.ts` |
| Text to positioned strokes | `src/lib/handwriting/compose.ts` |
| Timeline: progress in, complete frame out | `src/lib/handwriting/timeline.ts` |
| Phrases and stage layouts (typed) | `src/config/handwriting.ts` |
| Calibrated pen and cap | `src/components/manuscript/CalibratedPen.tsx` |
| Stage: strokes, bottle, pen, shadows | `src/components/manuscript/HandwritingStage.tsx` |
| Lab page and controls | `src/app/manuscript-lab/` |

- **Real strokes.** Each letter is an SVG centre line drawn for this project. Ink appears by
  `stroke-dasharray` along the path; no font and no clipping mask over text. Lowercase
  letters join, and dots and crossbars are added after each word.
- **Nib.** While writing, the nib is placed with `getPointAtLength` at the same length as
  the ink.
- **Sequence.** Capped pen, cap slides off and is stood by the bottle, dip, "Hi, I'm
  Ajitesh", second dip, "A storyteller", pen held clear.
- **Determinism.** A paused GSAP tween is the only clock. Each frame depends only on its
  progress, so playing, reversing, scrubbing and scrolling give the same pictures.
- **No per-frame React state.** Frames are written directly to the page.
- **Shadows.** A blurred, darkened copy of the pen that meets the nib on paper and drifts
  away as the pen lifts. The supplied images are not modified.
- **Controls.** Play/pause, reverse, restart, speed, scrubber, scroll-driven mode, nib
  anchor, stroke paths and reduced motion.
- **Accessibility.** The two phrases are real text for screen readers, and are shown as
  plain text without JavaScript. The system's reduced-motion setting shows the finished
  writing with no movement.

## Refinement pass

| Request | What changed |
| ------- | ------------ |
| Pen 15–20% smaller | Pen length 440 to 360 stage units (18% smaller) on the landscape stage, 300 to 246 on the phone stage. The nib offset is stored as a fraction of the picture, so calibration is untouched. |
| Bottle and cap in proportion | Both are sized from the same pen length, so they shrank by the same 18%. The bottle is still 0.52 of the pen's length and the cap still shares the pen's scale. |
| Softer, lighter, closer shadow | Blur 5 to 7 px, peak opacity 0.20 to 0.10, offset from the nib 2 to 1 px, and 6° of spread instead of 13°. It still drifts away as the pen lifts. |
| Hierarchy | Landscape: name at 0.95×, "A storyteller" at 1.9× (twice the size). Phone: the name moves onto one line at 0.65× and "A storyteller" is 1.1×. Stroke thickness grows with size more slowly than the writing does, so the large phrase does not turn into marker pen. |
| Natural variation | Each stroke has its own speed profile: it eases at both ends and speeds up and slows down by about 1.65× (median) in between. Ink width follows the speed, thicker where the pen is slow, by up to 22% along a stroke. Both depend only on the stroke's number and its progress. |
| Introduction preset | A second pace, selectable beside the original. Introduction: 7.75 s on the landscape stage and 5.9 s on the phone stage. Prototype: 25.55 s and 19.08 s (a little longer than before only because "A storyteller" is now larger). |

Ink is now laid in pieces of about 22 stage units, each its own width, instead of one
width per stroke. The nib is still placed with `getPointAtLength` at the end of the ink, and
the engine, clock and placement code are as before. The faint edge copies that give the
broad-nib look are grouped, so overlapping pieces do not darken where they meet.

## Measured alignment

Distance between the calibrated nib anchor and the leading end of the visible ink, both read
back from the rendered page, at 900 progress points per width. The ink end is now read from
the rendered ink pieces themselves.

Introduction pace:

| Viewport | Duration | Writing samples | Largest error (CSS px) | Stray ink | Order-dependent frames | Horizontal overflow |
| -------- | -------- | --------------- | ---------------------- | --------- | ---------------------- | ------------------- |
| 360 × 740 | 5.9 s | 474 | 0.031 | 0 | 0 | 0 |
| 390 × 844 | 5.9 s | 474 | 0.019 | 0 | 0 | 0 |
| 768 × 1024 | 7.75 s | 540 | 0.014 | 0 | 0 | 0 |
| 1280 × 720 | 7.75 s | 540 | 0.028 | 0 | 0 | 0 |
| 1440 × 900 | 7.75 s | 540 | 0.017 | 0 | 0 | 0 |

Prototype pace, the same five widths: largest error 0.031, 0.019, 0.014, 0.028 and 0.017 px,
with no stray ink, no order-dependent frames and no overflow.

The target was 2 px. This is a geometric measurement: it proves the anchor follows the ink.
How true the anchor is to the picture of the nib depends on the Phase 1 calibration.

- **Jumps:** sampling four times as finely made the largest step between samples four times
  smaller at every width, so the nib's path is continuous.
- **Forward and reverse playback:** real playback at 2×, read on every animation frame:
  largest error 0.028 px forwards (388 frames) and 0.028 px in reverse. Ink never shrank
  going forwards. Jumping about in scattered order gave the same frame every time.
- **Scroll mode:** the same position gave the same frame going down and up.
- **Resize:** progress was kept across 900, 390, 1440 and 1280 px, including the change to
  and from the phone layout.
- **Reduced motion:** detected from the system setting, Play disabled, nothing moved over
  1.2 s, all ink shown, text available to screen readers.
- **Clipping and overflow:** no horizontal overflow at any width, and the screenshots show
  nothing cut off. The portrait stage has spare space above and below.
- **Variation:** ink width varies up to 1.22× along a stroke (1.0 on tiny strokes such as
  dots). Speed within a stroke, fastest over slowest, has a median of 1.65× (introduction)
  and 1.75× (prototype), measured on the middle 80% of each stroke with at least 12 samples.

## Measured performance

Visible Edge window, development server, Intel UHD graphics, 180 Hz display, one full
introduction playback each.

| Viewport | CPU | Average fps | 95th / 99th percentile frame | Worst frame | Frames over 25 ms | Main thread per frame |
| -------- | --- | ----------- | ---------------------------- | ----------- | ----------------- | --------------------- |
| 1440 × 900 | normal | 159.2 | 11.2 / 16.7 ms | 16.9 ms | 0 of 1235 | 1.18 ms |
| 1280 × 720 | normal | 170.2 | 11.0 / 11.2 ms | 16.7 ms | 0 of 1320 | 1.13 ms |
| 390 × 844 | slowed 4× | 168.5 | 11.1 / 11.2 ms | 39.1 ms | 1 of 994 | 4.50 ms |

The 60 fps target is met on this computer. The slowed run imitates a weaker processor only;
it is not a phone. Each frame costs a little more than before (about 1.2 ms against 0.9 ms)
because the ink is now many pieces, but only the stroke being written is touched. The
average frame rate is lower than the earlier 179 fps because of the shorter, busier run, not
a missed target.

## Hydration warning: `webcrx-bridged` and `webcrx`

- **Original warning:** `.next/dev/logs/next-development.log` shows React reporting two
  attributes on `<html>`, `webcrx-bridged=""` and `webcrx=""`, present in the browser and
  absent from the server HTML.
- **Clean browser:** `scripts/check-hydration.mjs` opens Edge with a new empty profile and
  extensions disabled, and loads `/`, `/manuscript-lab`, `/calibration` and `/about`. On all
  four: no hydration message, no console warning, and no attribute added to `<html>` or
  `<body>`.
- **Source:** neither name appears anywhere in `src`, `public`, `scripts` (apart from this
  check) or in Next.js itself.
- **Reproduction:** in the same clean browser, adding just those two attributes to `<html>`
  before the page loads produces the identical hydration warning.
- **Conclusion:** the attributes come from something running inside the original browser
  profile, almost certainly an extension that marks pages it has inspected. I could not
  identify which one from here, and a clean profile cannot say. To confirm, open the site in
  a private window with extensions off, or turn extensions off one by one.
- **Action:** none. `suppressHydrationWarning` was not added and server rendering is
  unchanged. Visitors without that extension will not see the warning, and it appears only in
  development.

## Test results

| Check | Result |
| ----- | ------ |
| `npm run check` (lint, types, production build) | Pass |
| `/manuscript-lab` on the production server | 404 (the home page returns 200) |
| Console errors or warnings during the browser checks | None, apart from the missing favicon (ignored) |
| Reduced motion, scroll mode, resize, text without JavaScript | Pass |
| Hydration check in a clean browser, four pages | Pass |

To repeat: start `npm run dev`, then run `node scripts/verify-manuscript-lab.mjs`,
`node scripts/record-manuscript-lab.mjs` and `node scripts/check-hydration.mjs`. The second
needs Playwright's free ffmpeg once (`npx playwright-core install ffmpeg`). `playwright-core`
is a development dependency and drives the installed Edge.

## Limitations

- **Not tested:** real phones and touch scrolling, Safari, Firefox, and a screen reader.
- **Lettering:** one hand, designed by me. It covers only the letters in the two phrases.
- **Line quality:** the broad-nib look is imitated with offset copies of each stroke, and the
  width variation is a function of the pen's speed, not real pressure. There is no ink bleed.
- **Cap:** the flat artwork is turned upside down while on the pen, so its highlights turn
  with it.
- **Layouts:** two only (landscape, and phone below 640 px). A tablet held upright has spare
  space above and below, and "A storyteller" is smaller than the name on phones.
- **Layout change:** progress is kept as a percentage, and playback pauses.
- **Length:** the introduction preset is 6 to 8 seconds; the home page still needs a skip
  control.
- **Production bundle:** the route returns 404, but the build still emits its JavaScript
  chunk. No page loads it.
