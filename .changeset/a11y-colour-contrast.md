---
'@eventuras/ratio-ui': patch
'@eventuras/ratio-ui-core': patch
'@eventuras/ratio-ui-shiki': patch
---

Fix colour contrast and keyboard access found by the accessibility checks.

- **Status colours.** `--success-solid`, `--info-solid` and `--error-solid` are a step darker (`#03834d`, `#297a9b`, `#ce3d3e`), so their on-solid text reaches 4.5:1 (it was 3.4, 4.3 and 4.2:1). Same hues; every theme that inherits them follows, and the Bureau and Tabula theme objects in `@eventuras/ratio-ui-core` carry the new values. Fills (Meter, Timeline, chart series, the LiveIndicator dot) still clear 3:1 on every theme's surfaces.
- **`Badge`** filled status badges use the status's on-solid text instead of white, so a warning badge is dark text on amber. With `definition`, the badge renders a `<dl>` around its `<dt>`/`<dd>` instead of a `<span>`, which was invalid markup.
- **`Button variant="danger"`** darkens on hover instead of fading to 90% opacity, which let the page through and took the label under 4.5:1.
- **`Console`**: the `light` and `dark` themes now set `surface-light` / `surface-dark` on the root, so the shared tokens they read (status text, `LiveIndicator`, chips) follow the console's scheme rather than the page's. A light console on a dark page no longer shows pale green "Live" on a light chip. Severity chips use the `--*-text` tokens, the light theme's `--c-subtle` is `--color-neutral-600` (was 500, 4.2:1), and the milliseconds of a timestamp are no longer faded to 60% opacity.
- **`CodeBlock`**: `--code-gutter` and `--code-muted` reach 4.5:1 in light and dark, on the body, the header and the annotation tints. The scrollable code area takes keyboard focus (`tabIndex={0}`, `role="group"`, named by the new `labels.code`, default "Code"), and the collapse toggle has a name when its row shows no text (a `languageSelector` and no `filename`; new `labels.toggleCollapse`, default "Toggle code").
- **`Table`**: the horizontal scroll wrapper takes keyboard focus, so a wide table can be scrolled without a mouse. Every table is now one tab stop.
- **`@eventuras/ratio-ui-shiki`**: with the default themes, github-dark's comment grey (`#6a737d`, 3.8:1 on the dark code surface) renders as `#78818b`, and github-light's orange (`#e36209`, 3.5:1 on white) as `#ca4b00`. Other themes are untouched. Precomputed tokens pick this up when you regenerate them.
