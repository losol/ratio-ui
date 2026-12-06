---
'@eventuras/ratio-ui-music': patch
---

Put the component styles of `@eventuras/ratio-ui-music` in the `components` cascade layer, and keep a dimmed `Pad` readable.

- `music.css` imports each component's stylesheet into `@layer components`, below Tailwind's `utilities`, so a utility in a `className` (`<Scope className="h-48" />`) and the app's own unlayered CSS override the defaults. It states the layer order `theme, base, components, utilities` itself, so the order holds when `music.css` is imported first or alone. The tokens stay unlayered.
- A dimmed `Pad` is no longer drawn at half opacity. Its face drops to the page's surface and its border is dashed, while its text keeps a 4.5:1 contrast: a dimmed pad is still pressable. Held and selected still show on it. New tokens: `--pad-dimmed-face` and `--pad-dimmed-text`.
