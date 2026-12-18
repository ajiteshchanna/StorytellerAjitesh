# The Living Manuscript: Project Plan

Each phase is built, reviewed and approved on its own. No phase starts without approval.

## Standing rules

- No paid APIs, plugins, assets, database or backend. Ask before adding any paid dependency.
- All animation and interaction runs in the browser. Target: Vercel Hobby.
- No invented biography, credits, descriptions or achievements. No stand-in project images.
- Every page stays readable and navigable without animation.
- Every animated feature ships with its reduced-motion behaviour in the same phase.

## Criteria for every phase

- `npm run check` passes with no errors or warnings.
- Keyboard navigation works and focus is visible.
- Text meets WCAG 2.2 AA contrast.
- Layout checked at 360, 768 and 1440 px widths.

## Design tokens

| Token          | Value     | Use                           |
| -------------- | --------- | ----------------------------- |
| Paper          | `#F6F2E9` | Background                    |
| Grid dot       | `#D8D0BF` | Notebook grid                 |
| Ink            | `#1B2560` | Headings, links, strokes      |
| Primary text   | `#16161A` | Body                          |
| Secondary text | `#6C675D` | Supporting text               |
| Wax            | `#782B36` | Seal and accents              |
| Gold           | `#BFA05D` | Decoration only, never text   |

Type: Instrument Serif (headlines), Caveat (annotations), Manrope (body and navigation).

Direction: paper grain, generous space, literary editorial layouts, cinematic photography,
restrained colour. No SaaS layouts, glassmorphism, heavy gradients or rounded-card grids.

## Phases

The roadmap is approved.

## Approved decisions

- Manrope replaces Satoshi. Instrument Serif and Caveat stay.
- Ajitesh supplies the stationery images ([STATIONERY_SPEC.md](STATIONERY_SPEC.md)). No
  Higgsfield or paid API.
- The first animation prototype uses custom vector handwriting paths. Personal handwriting
  samples are an optional later refinement.
- Content, pictures, links and the PDF come from the one-page portfolio, which is never
  modified ([ASSET_MANIFEST.md](ASSET_MANIFEST.md)).
- Only the contact details published there are used.
- Git is local only: no remote, push or deployment yet.
- Vercel is the intended host, once free-tier eligibility is confirmed.

## Home page sections, in order

| # | Section | Content | Data |
| - | ------- | ------- | ---- |
| 1 | The Opening | Handwritten "Hi, I'm Ajitesh", then "A storyteller" | `profile`, custom paths |
| 2 | The Storyteller | Introduction and creative philosophy | `profile` |
| 3 | From Ink to Frames | Ink trail becoming a filmstrip | `films` |
| 4 | Stories in Words | Articles, original stories, poetry | `articles`, `stories`, `poems` |
| 5 | My Creative Process | Observe, Imagine, Write, Create | To be added |
| 6 | The Creative Lab | Works in progress | `experiments` |
| 7 | The Journey | Training and milestones | `training` |
| 8 | The Final Signature | Contact, portfolio download, AC wax seal | `contact`, `profile` |

### Phase 0: Foundations (complete)

Project setup, routes, design tokens, fonts, content models, asset folders, documentation.

Accepted when: every route loads or returns a deliberate "not found", and lint, type check
and build pass.

### Phase 1: Asset preparation and stationery calibration (complete)

Asset audit, manifest, shared paper, grid, ink and shadow styles, processing of the four
stationery images, measured geometry in `src/config/stationery.ts` and a development-only
preview at `/calibration`.

Calibration notes for later phases:

- The pen and cap share one scale. The cap rim is 1.32 times as wide as the pen's cap-seat
  ring, chunkier than a typical real cap, so that the cap still covers the nib.
- To show the pen capped, draw pen, cap, then the barrel again (see `cap.openingDepth`).
- The 40 degree writing angle is provisional until ink is drawn under the nib.
- Remove `src/app/calibration` once the pen is in use.

### Phase 2: Fountain pen animation engine (complete, awaiting approval)

An isolated, development-only prototype at `/manuscript-lab`: the calibrated pen, cap and
bottle, stroke-based handwriting from custom vector paths for "Hi, I'm Ajitesh" and "A
storyteller", pen lifts, ink dipping, dynamic shadows and scroll-driven writing in both
directions. Results in [PHASE_2_REPORT.md](PHASE_2_REPORT.md). A refinement pass (smaller pen, hierarchy,
soft shadow, varied width and speed, a 6 to 8 second introduction pace) is done. Ink bleed is not. No final home page, inner pages, navigation, ink colours or filmstrip.

Accepted when: the nib stays within 2 CSS px of the end of the ink during strokes; there
are no jumps or stray lines; it works at 360, 390, 768, 1280 and 1440 px; it plays near
60 fps on a capable desktop; text is available without animation; and the route does not
exist for visitors in production.

### Phase 3: Editorial design and static home page

Type scale, header and footer, mobile navigation, and the home page as a still composition
with room reserved for ink.

Accepted when: the home page reads well with JavaScript disabled, contains only approved
copy, and scores at least 90 for performance and accessibility in Lighthouse on mobile.

### Phase 4: Content and inner pages

About, Films, Writings, Creative Lab, Journey and Contact, plus film and writing detail
pages. MDX typography. Metadata, social images, sitemap. The one-page portfolio.

Needs: the writing texts and links, poetry, film descriptions and credits.

Accepted when: every published entry has a working page, missing optional fields leave no
empty gaps, and video players load only after the visitor asks.

### Phase 5: Writing that follows the reader

Scroll-synchronised writing and reverse writing, continuous SVG ink trails between
sections, drawn illustrations and heading underlines, and a skippable introduction.

Accepted when: scrolling is never hijacked, the introduction can be skipped by keyboard and
is not replayed on every visit, trails survive resizing and font loading, and reduced
motion shows finished ink with no movement.

### Phase 6: Ink to filmstrip

The signature transition from a handwritten trail into a cinematic filmstrip.

Accepted when: it plays forwards and backwards with scroll, holds about 60 fps on a
mid-range phone, and has a still composition for reduced motion.

### Phase 7: Visitor interactions

Ink bottle with colour switching, doodling canvas and the AC wax seal.

Accepted when: each works with touch, mouse and keyboard where it makes sense, ink colours
keep text readable, doodles stay on the visitor's device, and drawing never blocks page
scrolling by accident.

### Phase 8: Quality and performance

Cross-browser and real-device testing, screen reader pass, asset compression, animation
budget on desktop, tablet and mobile.

Accepted when: Core Web Vitals are in the "good" range in lab testing and no serious
accessibility issues remain.

### Phase 9: Launch

Final content and licence check, then deployment to Vercel after explicit approval.

## Technical risks

| Risk | Effect | Response |
| ---- | ------ | -------- |
| A font file holds letter outlines, not pen strokes | Text cannot simply be "written" | Draw centreline paths for the chosen words, ideally traced from real handwriting; animate only those |
| SVG strokes have one width | Thickness cannot vary along a stroke | Filled letter shapes revealed through an animated mask; prototype early in Phase 2 |
| Nib drifts from the ink across screen sizes | Breaks the illusion | Keep pen and paths in one SVG coordinate system; store the nib offset as data |
| Long trails depend on page layout | Misaligned after resize or content changes | Build per section, recalculate on layout change, refresh ScrollTrigger |
| GSAP with App Router navigation | Duplicate or orphaned animations | Use `useGSAP` for scoped cleanup; keep animation in small client components |
| Large SVG, canvas and photographs on phones | Dropped frames, slow loading | Lazy-load, simplify on small screens, pause off screen, set size budgets |
| Introduction delays the content | Poor first impression and LCP | Render content first; make the introduction an overlay that can be skipped |
| Stationery art is regenerated | Measured anchors become wrong | Re-run `scripts/process-stationery.mjs`, re-measure, check `/calibration` |
| Manrope has no italic | Browsers slant it artificially | Use Instrument Serif italic for emphasis where it matters |
| Large source files (20 MB PDF, 5.5 MB still) | Bandwidth use and repository weight | Serve images through `next/image`; label the PDF size; consider a lighter export |
| Vercel Hobby is non-commercial | A site soliciting paid work may not qualify | Confirm the site's purpose before Phase 9 |
| Hobby bandwidth limits | Self-hosted video would exhaust them | Embed video from YouTube or Vimeo |
| Lucide no longer ships brand logos | No ready-made social icons | Use text links or locally stored official marks |

## Outstanding items

1. (Resolved) Phase 2 is the pen prototype and the static home page is Phase 3.
2. Text or links for the listed writings; any poetry.
3. Film descriptions, years and credits, if they are to appear.
4. Creative philosophy text beyond the portfolio introduction, if wanted.
5. A line for each step of the creative process, if wanted.
6. Confirmation of Vercel Hobby eligibility before deployment.
