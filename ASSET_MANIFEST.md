# Asset Manifest

Source folder: the completed one-page portfolio, `../One_Page_Portfolio` (read only).
Copies are byte-for-byte; only names and locations changed. Sizes are in pixels.

## In this project

| File | Dimensions | Size | Purpose | Source file |
| ---- | ---------- | ---- | ------- | ----------- |
| `public/assets/portraits/ajitesh-channa.png` | 1199 × 1312 | 534 KB | Portrait: The Storyteller | `assets/images/profile.png` |
| `public/assets/films/the-man-who-believed/poster.png` | 901 × 1600 | 991 KB | Film poster | `assets/images/the-man-who-believed.png` |
| `public/assets/films/kuch-kehna-tha/poster.png` | 2400 × 1600 | 5.5 MB | Film still | `assets/images/kuch-kehna-tha.png` |
| `public/assets/films/alone/poster.png` | 1672 × 941 | 1.6 MB | Film image | `assets/images/alone.png` |
| `public/assets/films/junoon-the-psycho-killer/poster.png` | 1807 × 1015 | 1.6 MB | Film still | `assets/images/junoon.png` |
| `public/assets/films/chai-ki-tapri/poster.png` | 1808 × 982 | 1.2 MB | Film title card | `assets/images/chai-ki-tapri.png` |
| `public/assets/portfolio/ajitesh-channa-portfolio.pdf` | A4, one page | 20 MB | Downloadable portfolio | `output/Ajitesh_Channa_Creative_Portfolio.pdf` |

Text content (introduction, contact links, film links, training, writing titles) was
transcribed from `content.json` into `src/content`.

## Fonts

| File in `src/assets/fonts` | Source | Licence |
| -------------------------- | ------ | ------- |
| `instrument-serif-latin-400-*.woff2` | Instrument Serif | OFL |
| `caveat-latin-wght-normal.woff2` | Caveat | OFL |
| `manrope-latin-wght-normal.woff2` | `@fontsource-variable/manrope` 5.3.2 (npm) | OFL |

## Awaiting supply

`pen.png`, `cap.png`, `bottle.png`, `seal.png`: see `STATIONERY_SPEC.md`.

## Available in the source folder, not copied

| Items | Reason |
| ----- | ------ |
| `assets/textures/paper-ivory.jpg`, `paper-grey.jpg` | Paper grain is generated in CSS; usable later if wanted |
| `assets/textures/wood.jpg`, `blue-felt.jpg`, `grid.svg` | Scrapbook style, not the manuscript style |
| `assets/decorations/*.svg`, `assets/site/*.svg` | Flat scrapbook illustrations; candidates for The Creative Lab |
| Scrapbook fonts (Jersey 10, Great Vibes, Comic Neue, Poppins, Anton) | Not in the type system |
| `output/*.png` | The PDF covers the download |
| Root-level photo originals | Same pictures as `assets/images` |
| `kuch-kehna-tha.JPG` | **Do not publish:** 6000 px original with camera metadata, which appears to include location |
| `reference.jpg`, `assets/reference.png` | **Do not publish:** another person's portfolio, including contact details |
