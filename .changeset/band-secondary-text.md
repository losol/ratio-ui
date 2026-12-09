---
'@eventuras/ratio-ui': patch
---

`Text color="secondary"` is now readable inside a coloured `Hero` (`surface="primary|accent"`) or a coloured `Footer` (`surface="primary|secondary|accent"`). The bands set `--secondary-text` to their own muted ink. Before, secondary text kept the page's colour, which was tuned for the page surface and fell under 4.5:1 on the band.
