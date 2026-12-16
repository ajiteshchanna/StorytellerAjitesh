# Stationery Asset Specification

Four images, supplied by Ajitesh, placed in `public/assets/stationery/` with these exact
names. Their geometry is recorded in `src/config/stationery.ts`.

**Status:** delivered and calibrated. The measured values are in
`src/config/stationery.ts` and take precedence over the targets below. Differences: the
bottle mouth is 410 wide (target 360), and the cap is proportionally wider than a typical
one. The optional ink mask was not supplied.

## Rules for all four

| Requirement | Value |
| ----------- | ----- |
| Format | PNG, 8-bit RGBA, sRGB |
| Background | Fully transparent, with no halo or fringe (check on both white and near-black) |
| Shadows | None baked in: no drop, contact or floor shadow. The site adds shadows |
| Lighting | Soft, from the upper left, the same on all four; no blown highlights |
| Look | Photorealistic, one matching set: same materials, metal tone and colour temperature |
| Branding | No maker's names, logos, trademarks or engraved text, except AC on the seal |
| Metadata | No EXIF, GPS or author data |
| Rights | Yours to publish. Note how each was made, for the asset manifest |

Coordinates below are pixels from the top-left corner. Aim for them; small differences are
measured and corrected in the configuration. A larger file with the same proportions is
also fine.

## pen.png: the fountain pen without its cap

| Property | Requirement |
| -------- | ----------- |
| Canvas | 400 × 2400 |
| Pose | Perfectly upright, nib pointing **down**, pen axis on x = 200 |
| View | Straight on, no perspective or foreshortening |
| Nib | Top face toward the viewer, so the slit and breather hole show; slit centred and vertical |
| Nib tip | At (200, 2376), sharp and uncropped |
| Barrel end | At y = 24 |
| Parts | Nib, feed, grip section and barrel. No cap, and no cap posted on the end |
| Finish | Deep ink blue (near `#1B2560`) or black, with antique-gold trim (near `#BFA05D`) |
| Max size | 1.5 MB |

The site turns this image about the nib tip to about 40° clockwise for writing, so the
barrel leans up and to the right. Upright source art keeps the nib position exact.

## cap.png: the matching cap

| Property | Requirement |
| -------- | ----------- |
| Canvas | 400 × 1200 |
| Pose | Upright, open end **down**, axis on x = 200 |
| Clip | Facing the viewer |
| Rim | Bottom edge centred at (200, 1176) |
| Scale | The same pixels per millimetre as `pen.png`, so that it fits the pen |
| Max size | 800 KB |

## bottle.png: the open ink bottle

| Property | Requirement |
| -------- | ----------- |
| Canvas | 1200 × 1200 |
| View | From the front, camera slightly above (10° to 15°), so the mouth reads as an ellipse |
| State | **Open**, with no lid anywhere in the image; nothing inside or touching the mouth |
| Mouth | Centre near (600, 240), about 360 wide |
| Base | Resting line centred near (600, 1152) |
| Contents | Clear glass, ink blue near `#1B2560`, filled to about two thirds; any label blank |
| Max size | 1.5 MB |

Optional, and needed only for ink colour switching in Phase 7: `bottle-ink-mask.png`, the
same canvas, solid white where ink is visible and transparent elsewhere.

## seal.png: the AC wax seal

| Property | Requirement |
| -------- | ----------- |
| Canvas | 1200 × 1200 |
| View | Directly from above |
| Position | Centred on (600, 600), about 1100 across, with an irregular poured edge |
| Wax | Burgundy near `#782B36`, semi-gloss |
| Monogram | Interlaced **A** and **C**, pressed in relief and legible at 96 px wide |
| Max size | 1 MB |

## Acceptance checks on delivery

1. File names, canvas sizes and transparency match.
2. Edges are clean on light and dark backgrounds.
3. The nib tip is one clear point, and the pen axis is upright within 0.5°.
4. The cap sits on the pen at the correct scale.
5. The monogram reads at small size.
6. `src/config/stationery.ts` is measured and `calibrated` is set to `true`.
