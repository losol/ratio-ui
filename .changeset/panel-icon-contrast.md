---
'@eventuras/ratio-ui': patch
---

A status icon in `Panel.Header` (and so in `Callout`) takes the status text colour, the colour of a filled panel's text, instead of the solid colour of the stripe. The yellow warning icon was under 3:1 against a light page, and the green success icon under 3:1 on a filled panel in tabula's dark theme; every status icon is now at least 4.9:1 in all the built-in themes. A `neutral` panel keeps its grey icon. The colour is the new `--panel-icon` variable, which a class on the panel can set.
