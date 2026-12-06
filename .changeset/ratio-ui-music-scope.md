---
'@eventuras/ratio-ui-music': minor
---

Add `Scope` to `@eventuras/ratio-ui-music`: an oscilloscope that draws the samples `read` hands it, and makes no sound.

- Draws a canvas on `requestAnimationFrame` at the device's pixel ratio, sized to its CSS box. `trigger="rising"` starts the trace at an upward zero crossing so a held note stands still; `trigger="free"` starts at the first sample. `gain` scales the trace and `window` sets how many samples fit across.
- The loop stops while the canvas is off screen or the page is hidden, and when the scope unmounts. `paused` stops calling `read` and keeps the last frame.
- The trace keeps moving under reduced motion, as it is live data; set `paused` to stop it.
- The `--scope-*` tokens set the colours, now from `--border-1`. The styles are in `music.css`.
