# Ajitesh Channa: The Creative Personality

*A storyteller in frames and words.*

The source of "The Living Manuscript", a portfolio site presented as a story written in ink.
Phase 2 (the pen animation prototype, at `/manuscript-lab` in development) is built; public
pages are still placeholders. See
[PROJECT_PLAN.md](PROJECT_PLAN.md) for the roadmap.

## Requirements

- Node.js 24.x (see `engines` in `package.json`)
- npm

No accounts, API keys, database or environment variables are needed.

## Setup and development

```bash
npm install
npm run dev
```

Then open <http://localhost:3000>.

## Scripts

| Command             | What it does                               |
| ------------------- | ------------------------------------------ |
| `npm run dev`       | Development server                         |
| `npm run lint`      | ESLint; warnings count as failures         |
| `npm run typecheck` | Generates route types, then runs `tsc`     |
| `npm run build`     | Production build                           |
| `npm run start`     | Serves the production build                |
| `npm run check`     | Lint, type check and build, in that order  |

## Structure

```
src/
  app/                  Routes (App Router)
  components/layout/    Header and footer
  components/ui/        Shared interface pieces
  components/manuscript/  Reserved for pen and ink features
  content/              All site content, as typed data
  config/               Stationery geometry
  types/                Content models
  lib/                  Fonts, navigation and the handwriting engine
  assets/fonts/         Local fonts and their licences
public/assets/          Images and other public files
```

## Adding content

Content lives in `src/content`; the models are in `src/types/content.ts`. Pages read it
through `src/content/index.ts`.

- Only `slug`, `title` and `published` are required for films, writings and experiments.
  Leave out anything not yet known.
- Set `published: true` to list an entry and create its page. Slugs must be unique, and
  articles, stories and poems share one set.
- For long-form writing, see `src/content/writings/README.md`.

A writing without a `body` (or a poem's `stanzas`) is listed by title and has no page.

## Stationery images

`node scripts/process-stationery.mjs` rebuilds `public/assets/stationery` from
`design/stationery-originals`. In development, <http://localhost:3000/calibration> shows the
assets with their anchor points.

## Project documents

- [PHASE_2_REPORT.md](PHASE_2_REPORT.md): pen animation results and limitations
- [PROJECT_PLAN.md](PROJECT_PLAN.md): roadmap, decisions, risks
- [ASSET_MANIFEST.md](ASSET_MANIFEST.md): where every asset came from
- [STATIONERY_SPEC.md](STATIONERY_SPEC.md): requirements for the pen, cap, bottle and seal

## Styling

Colours and layout tokens are CSS variables in `src/app/globals.css`, exposed to Tailwind
as utilities such as `bg-paper`, `text-ink`, `font-serif` and `font-hand`. Antique gold is
for decoration only, because it is too light for text on paper.

## Fonts

Instrument Serif, Caveat and Manrope, all under the SIL Open Font License. Licences are in
`src/assets/fonts/licenses`.

## Deployment

The project is a standard Next.js app suited to Vercel. Nothing has been deployed. The
Vercel Hobby plan is limited to personal, non-commercial use; check this before launch.
