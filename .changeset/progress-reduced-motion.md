---
'@eventuras/ratio-ui': patch
---

`ProgressBar` and `ProgressRing` respect reduced motion. When the reader's system asks for it (`prefers-reduced-motion: reduce`), the fill no longer animates in on mount and no longer slides when the value changes: it shows the value at once, as `Meter` already did. The transitions moved from an inline `style` into the component CSS (`.ratio-progress-bar-fill`, `.ratio-progress-ring-fill`), with the same durations and easing.
