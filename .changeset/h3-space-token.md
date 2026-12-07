---
'@eventuras/ratio-ui': patch
---

`h3` in `ratio-ui.css` gets its top margin again. The rule read `var(--space-md)`, a token that does not exist, so the margin computed to 0 and an `h3` sat directly under the text above it. It now reads `--space-m` (1.3125–1.5rem, between `h2`'s `--space-xl` and `h4`'s `--space-s`). Pages that use `ratio-ui.css` will see more space above every `h3` that does not follow another heading.

Two classes that generated no CSS are fixed as well:

- `Button` with `variant="text"`: the hover background is the translucent tint the class list asked for (`primary-200` at 20%, Tailwind v3's `bg-opacity-20`), not the solid `primary-200` it has shown since the Tailwind v4 upgrade.
- `FileDrawer`: the preview frame's border uses `--border-1` (`border-border` was not a class), instead of the current text colour.

A new build check, `check-token-refs`, fails on a `var(--…)` reference to a custom property that is not defined and has no fallback.
