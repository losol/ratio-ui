---
'@eventuras/ratio-ui': minor
---

A `Stamp` can land, and it keeps its slant while it does.

- **`animate-land`** is a new animation utility: the element comes down from large and faint, past its size and back, with a small twist. It runs once, and it stands still under `prefers-reduced-motion` without `motion-reduce:animate-none`. Put it on a stamp that appears: `<Stamp tone="success" className="animate-land">Passed</Stamp>`.
- **The slant is now the CSS `rotate` property**, not a `transform`. An animation or a utility that sets `transform` (`animate-pop`, `animate-land`, one of your own) used to replace the slant while it ran, so the stamp straightened and snapped back. Now it adds to it.

If you cancelled or changed a stamp's slant by overriding `transform` on it, use the `tilt` prop, the `--stamp-tilt` token or the `rotate` property instead. A Tailwind `rotate-*` utility on a stamp now sets its slant, where it used to add to it.
