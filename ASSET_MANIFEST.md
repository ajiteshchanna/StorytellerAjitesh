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

## Stationery

Custom-generated and supplied by Ajitesh. Published files are built from the untouched
originals by `scripts/process-stationery.mjs`: alpha cleanup, uniform scaling, placement on
the specified canvas and 256-colour PNG compression. The artwork is not otherwise edited.

| File in `public/assets/stationery` | Original | Final | Scale | Purpose |
| ---------------------------------- | -------- | ----- | ----- | ------- |
| `pen.png` | 819 × 1920, 538 KB | 400 × 2400, 200 KB | 1.273 (enlarged) | Writing pen |
| `cap.png` | 1159 × 1358, 801 KB | 400 × 1200, 133 KB | 0.751 | Pen cap |
| `bottle.png` | 1254 × 1254, 1.9 MB | 1200 × 1200, 460 KB | 0.958 | Ink bottle |
| `seal.png` | 1254 × 1254, 2.1 MB | 1200 × 1200, 694 KB | 0.978 | AC wax seal |

Originals are kept in `design/stationery-originals/`, outside `public/`, so they are not
served by the site.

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

## Cinematic archive (Phase 4)

Supplied by Ajitesh as 11 files. The untouched originals are kept in `design/cinematic-originals/` (outside `public/`). Published files in `public/assets/cinematic/` are built by `scripts/process-cinematic.mjs`: WebP, alpha preserved, resized.

| Original | Published | Original size | Final | Notes |
| -------- | --------- | ------------- | ----- | ----- |
| `ancient-books.png` 1536×1024 | `books.webp` 900×600 | 3.2 MB | 173 KB | Transparent |
| `binoculars.png` 1536×1024 | `binoculars.webp` 800×533 | 2.6 MB | 61 KB | Opaque brown halo removed (`scripts/cutout-halo.mjs`); a few small flecks remain |
| `brass-clip.png` 1536×1024 | `clip.webp` 360×240 | 2.2 MB | 19 KB | Transparent |
| `cinema-camera.png` 1333×1180 | `camera.webp` 700×620 | 1.3 MB | 85 KB | Transparent |
| `compass.png` 1536×1024 | `compass.webp` 800×533 | 2.7 MB | 73 KB | Opaque brown halo removed; faint remnant near the lid |
| `film-reel.png` 1536×1024 | `reel.webp` 900×600 | 2.7 MB | 142 KB | Transparent |
| `landscape-sketch.png` 1536×1024 | `sketch.webp` 900×600 | 4.3 MB | 299 KB | Torn edges transparent |
| `quill-inkwell.png` 1145×1374 | `quill.webp` 640×768 | 1.3 MB | 74 KB | Transparent |
| `torn-pape.png` 1774×887 | `torn-paper.webp` 1400×700 | 3.5 MB | 357 KB | Name typo fixed; transparent edges |
| `parchment.webp` 1536×1024 | `parchment.webp` 1400×933 | 3.4 MB | 201 KB | Was a PNG named .webp; opaque |
| `leather.webp` 1536×1024 | `leather.webp` 1200×800 | 3.1 MB | 115 KB | Was a PNG named .webp; opaque |

The design reference is a visual reference only: none of its films, credits or photographs are used.

### Torn-edge masks (Phase 4.1)

`public/assets/cinematic/edges/`: `tear-top-{1,2,3}.svg`, `tear-bottom-{1,2,3}.svg`, `card-{1,2,3}.svg`. Procedural vector masks (about 2.5 KB each, no raster art), generated by `scripts/make-torn-edges.mjs` with fixed seeds. The supplied artwork was not regenerated. `torn-paper.webp` is no longer used by the pages (the parchment texture is torn by mask instead); it is kept for later phases. `public/assets/stationery/seal.png` (existing) is reused on film pages.
