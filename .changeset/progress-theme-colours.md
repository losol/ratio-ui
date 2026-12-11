---
'@eventuras/ratio-ui': patch
---

`ProgressRing` and `ProgressBar` take their colours from the theme. The named colours now resolve to the tokens themes set: `primary` to `--primary`, `success`, `warning`, `error` and `info` to `--color-success` and its siblings, and `neutral` to `--text-subtle`, as `Meter`'s tones do. The tracks use `--border-1` instead of a fixed light grey, so they no longer show near white in a dark theme.

Named colours and the tracks therefore change shade, in every theme, to match the rest of the theme. A raw CSS value passed as `color` (`#188097`, `var(--my-colour)`) is passed through unchanged.
