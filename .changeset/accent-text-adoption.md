---
'@eventuras/ratio-ui': patch
---

Accent-coloured text now uses `--accent-text`, so it reads in light themes too. `Heading.Eyebrow tone="accent"`, the `Teaser` eyebrow, the eyebrow in `Dialog` and `Drawer` headers, the role pill in `Menu`'s header, the italic accent in a display `Hero` title and a display `Footer` wordmark, and the `Footer` tag drew their text in `--accent`. That fill colour is too light for text on Bureau's and Tabula's light paper, where it fell well under 4.5:1. The footer tag's ink leans a little further toward the text colour, because it sits on a tint. In a `Hero` or `Footer` with `surface="primary|secondary|accent"`, accent text follows the band's own colours as before.
