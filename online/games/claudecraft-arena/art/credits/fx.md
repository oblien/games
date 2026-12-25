# Effects

| File | What it is | Source | Licence |
|---|---|---|---|
| `art/export/fx/shapes.webp` | 96 drawn shapes: slashes, stars, flames, feathers, flakes, runes (8 x 12 cells) | Captured ClaudeCraft Arena, part of our own game library | Same as that game in the library, original notices stay with it |
| `art/export/fx/puff.webp` | Smoke and cloud film, 8 x 8 pictures with normals and heat | same | same |
| `art/export/fx/ground.webp` | Floor marks: cracks, frost, scorch, sun, leaves | same | same |
| `art/export/fx/circles.webp` | Magic circles | same | same |
| `art/export/fx/noise.webp` | Three kinds of noise, repeats | same | same |

Converted (scaled down, channels packed, WebP) by `art/tools/fx-sheets.mjs`. Nothing was downloaded for this package.

The code in `src/fx/` is new. The way the sheets are sampled and blended (threshold for crisp edges, paint and light in one batch)
follows the captured effects module of the same game.
