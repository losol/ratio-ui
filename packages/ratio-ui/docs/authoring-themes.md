# Authoring a custom theme

ratio-ui themes are plain CSS custom properties. To create your own palette
(colors, rounding, fonts, …) you override a documented set of tokens under a
`data-theme` selector — no build step, no API. This is the same mechanism the
built-in `bureau` theme uses, so [`src/themes/bureau.css`](../src/themes/bureau.css)
is a real worked example.

A ready-to-edit starting point ships at
[`src/tokens/theme-template.css`](../src/tokens/theme-template.css) — copy it,
rename, and fill in. The built-in [`ink`](../src/themes/ink.css) theme is a
second worked example: semantic tokens only, two arms, nothing else. The
[`tabula`](../src/themes/tabula.css) theme shows the chrome tokens — corners,
frames, shadows, the press on a button, the paper under a field, the eyebrow
face — all set to a flat, square look.

## Loading a theme

A theme is a stylesheet you import after ratio-ui's own. The built-in named
themes are not part of `ratio-ui.css`; import the ones you use:

```css
@import '@eventuras/ratio-ui/ratio-ui.css';
@import '@eventuras/ratio-ui/themes/bureau.css';
@import '@eventuras/ratio-ui/themes/ink.css';
```

Your own theme loads the same way, from wherever it lives in your app.

## The two axes

Custom (named) themes use two orthogonal attributes on `<html>`:

| Axis | Attribute | Values | Meaning |
| --- | --- | --- | --- |
| Palette | `data-theme` | `bureau`, your themes… | brand: colors, radii, fonts |
| Light/dark | `data-color-scheme` | `light` \| `dark` | mode, always binary |

```html
<html data-theme="acme" data-color-scheme="light">
```

A named theme with no `data-color-scheme` falls back to its light block.

### A theme whose identity is dark

`ink` is a near-black theme, yet its light ("paper") arm is still the default
and the dark arm still sits on `data-color-scheme="dark"`. That is not a
convention for its own sake: ratio-ui's `dark:` utilities key on the page
attributes, so a theme that declared itself dark without the attribute would
get dark tokens but light `dark:`-variant styles. For a site that is always
ink, pin the attribute instead of syncing it to the OS:

```html
<html data-theme="ink" data-color-scheme="dark">
```

> **Standard (built-in) theme:** it still accepts mode in the palette
> attribute — `data-theme="light"` or `data-theme="dark"` — but that form is
> on its way out. It already responds to `data-color-scheme="dark"` with no
> `data-theme` set, and 3.0 drops the `data-theme="dark"` selector; use
> `data-color-scheme` for the standard theme too
> ([upgrading-to-3.md](upgrading-to-3.md#2-dark-mode-data-color-scheme)).

## Minimum viable theme

You only override what differs from standard — everything else inherits. The
smallest coherent theme defines brand + text + surfaces + borders:

```css
:root[data-theme="acme"] {
  color-scheme: light;
  --primary: #2563eb;
  --accent:  #f59e0b;
  --text:    #111827;
  --surface: #f8fafc;
  --card:    #ffffff;
  --border-1: #e5e7eb;
}
```

Then set `data-theme="acme"`. Done — buttons, cards, badges, inputs, etc. adopt
it because they read these tokens.

## Token contract

Override these under `:root[data-theme="<name>"]` (and the
`[data-color-scheme="dark"]` variant for dark). Anything omitted inherits the
standard theme.

### Brand

| Token | Role |
| --- | --- |
| `--primary` | primary actions, links |
| `--secondary` | secondary surfaces/buttons |
| `--accent` | highlights |
| `--text-on-primary` / `--text-on-secondary` / `--text-on-accent` | text drawn on each brand fill (must contrast it) |
| `--secondary-text` / `--accent-text` | the secondary and accent colours as text (`Text color="secondary"` / `"accent"`): same hue, lightness adjusted to reach WCAG AA (4.5:1) on `--surface` and `--card` |

`--secondary` is usually a fill a step off the surface, and a bright accent
rarely reads on a light page, so neither is used for text. When you change
`--secondary` or `--accent`, set the matching `-text` token in each mode too;
otherwise the standard theme's values apply. `Text` reads them with a
fallback to `--text-muted`, for token sets that do not define them at all.

### Text

| Token | Role |
| --- | --- |
| `--text` | body text |
| `--text-muted` | secondary text |
| `--text-subtle` | hints / placeholders |
| `--text-light` / `--text-dark` | fixed light/dark ink (rarely overridden) |

### Surfaces & borders

| Token | Role |
| --- | --- |
| `--surface` | page background |
| `--surface-glass` | the surface as frosted glass (Navbar `glass`) — declare it in every arm, `var(--surface)` resolves where it is written |
| `--card` | raised cards/panels |
| `--card-hover` | card hover state |
| `--border-1` | hairline border |
| `--border-2` | stronger border step |
| `--focus-ring` | focus ring color (feeds the focus shadow) |

### Rounding

| Token | Default | Note |
| --- | --- | --- |
| `--radius-sm` | `0.25rem` | drives every `rounded-sm` utility |
| `--radius` | `0.5rem` | `rounded` |
| `--radius-lg` | `0.75rem` | `rounded-lg` |
| `--radius-xl` | `1rem` | `rounded-xl` |

Set them all to `0` for sharp corners, or large values for soft ones.

### Fonts

| Token | Role |
| --- | --- |
| `--font-body` / `--font-sans` | body / sans text |
| `--font-display` | headings |
| `--font-mono` | code / monospace |

**Font-family stacks only.** ratio-ui never loads font files — embed the fonts
in your app (e.g. `@font-face` or a `<link>`).

### Status (optional — 5 tokens each)

`info`, `success`, `warning`, `error`. Per family:
`--<status>-solid`, `--<status>-on-solid`, `--<status>-bg`, `--<status>-border`,
`--<status>-text`. Omit to inherit standard.

### Chip (optional)

`--chip-bg`, `--chip-fg`, `--chip-border`, `--chip-on-solid`, `--chip-radius`.

### Advanced: color scales

The raw Tailwind scales (`--color-primary-50` … `--color-primary-950`, and the
same for `secondary`/`accent`/`neutral`/`success`/`warning`/`error`/`info`/`support`)
are also overridable per `data-theme`, because Tailwind v4 emits them as
`var(--color-*)` in utilities. Most themes only need the semantic tokens above;
override scales when you want `bg-primary-200/50`-style utilities to shift too.

## Dark variant

Add a second block; override only what changes:

```css
:root[data-theme="acme"][data-color-scheme="dark"] {
  color-scheme: dark;
  --surface: #0b0f19;
  --card:    #111827;
  --text:    #f3f4f6;
  --border-1: #1f2937;
}
```

Note on shared token files: the standard-theme dark overrides (e.g.
`theme.css`, `chip.css`, `retro.css`) key to **both** `:root[data-theme="dark"]`
and `:root[data-color-scheme="dark"]`, so they apply on either axis. Named
themes instead scope dark to their own selector, as in the block above. If you
add your own dark-only override for a *shared* token, match the
`data-color-scheme` arm so it triggers on the orthogonal axis too.

### Dark surfaces inside a light page

`.surface-dark` / `.surface-light` (the `dark` prop on Hero, Section,
Container, Navbar, Footer) are complete local token contexts: the standard
theme declares its whole light/dark set on them, so a dark rail on a light
page gets dark muted text, borders, cards and status colors. A named theme
adds its own arm — `[data-theme="acme"] .surface-dark { … }` — with the same
tokens as its dark variant. (The `dark:` Tailwind variant stays keyed to the
page attributes; inside a surface, rely on tokens.)

## Avoiding a flash when you resolve the theme in JS

The light theme is defined on bare `:root`, so a page with no `data-theme` is
styled and visible in light by default — nothing is required to see content.

If you pick the theme dynamically (localStorage / system preference) and apply
it *after* first paint, set `data-theme` **before first paint** with a blocking
inline `<script>` in `<head>`; that alone gives a correct, flash-free first
paint. If you can't, opt into the flash guard: add `data-theme-loading` to
`<html>` and set `data-theme` once resolved. See [css-exports.md](./css-exports.md).

## Checklist

- [ ] `:root[data-theme="<name>"]` block with `color-scheme: light` + brand/text/surface/border tokens
- [ ] `[data-color-scheme="dark"]` variant overriding what changes
- [ ] fonts embedded in your app (family tokens only)
- [ ] if resolving the theme in JS: `data-theme` set on `<html>` early (before paint), or `data-theme-loading` opt-in
- [ ] verified contrast on `--text-on-*` against their fills
