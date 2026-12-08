---
'@eventuras/ratio-ui': patch
---

`Spinner` is hidden from assistive technology (`aria-hidden="true"`). It is a decorative SVG with no name, so a screen reader could announce it as an unlabelled image. `Loading` already announces its text next to the spinner; where `Spinner` is used on its own, give the surrounding element the status text.
