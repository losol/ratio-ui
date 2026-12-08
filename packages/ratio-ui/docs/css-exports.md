# CSS Exports

ratio-ui provides flexible CSS imports to support different use cases:

## 1. Full Page Styling (`ratio-ui.css`)

Import this for complete page control with global styles:

```typescript
import '@eventuras/ratio-ui/ratio-ui.css';
```

**Includes:**
- Design tokens (colors, spacing, typography, borders)
- Component styles
- Utility classes
- Page-level base styles: `html`, `body`, `main`, headings, paragraphs, and
  the opt-in flash guard

**Use when:**
- Building a new app from scratch
- You want ratio-ui to control the entire page design
- You're okay with global body and typography styles

## 2. Component-Only Styling (`components.css`)

Import this to use ratio-ui components without ratio-ui's page-level styles:

```typescript
import '@eventuras/ratio-ui/components.css';
```

**Includes:**
- Design tokens (colors, spacing, typography, borders)
- Component styles
- Utility classes (the same guaranteed set as `ratio-ui.css`)

**Excludes** (these are only in `ratio-ui.css`):
- ratio-ui's page-level base styles: the `body` and `main` rules, the type
  scale and margins for h1–h6 and `p`
- The flash guard and the `scroll-margin-top` on anchor targets

**Still global in `components.css`:**
- Tailwind's preflight, in `@layer base`: `box-sizing`, `margin: 0`,
  `padding: 0` and `border: 0 solid` on every element, headings and lists
  unstyled, and the rest of Tailwind's reset.
- An unlayered `html { color: var(--text); background-color: var(--surface) }`
  (from `tokens/theme.css`). Being unlayered, it beats any layered rule your
  app sets on `html`.
- A `blockquote` element rule (`Blockquote.css`, in `@layer components`), so a
  plain `<blockquote>` in your app takes ratio-ui's blockquote style.
- The toast slide animations on `[data-rac][role='alertdialog'][data-entering]`
  and `[data-exiting]` (`Toast.css`, in `@layer components`). They match every
  React Aria element with `role="alertdialog"` in the app, not only ratio-ui's
  toasts.

**Use when:**
- Integrating ratio-ui into an existing app with its own design system
- You only want to use specific components
- You want to control your own global styles

Import one or the other, not both: `ratio-ui.css` already contains everything
in `components.css`.

## Import order when your app runs Tailwind

`ratio-ui.css` and `components.css` are prebuilt: each contains its own
`@layer theme` (the theme variables) and `@layer utilities` (the bundled
utilities). Your app's Tailwind build emits the same two layers again, and
within a layer the later rule wins. So each order has a cost today:

```css
@import '@eventuras/ratio-ui/ratio-ui.css'; /* or components.css */
@import '@eventuras/ratio-ui/themes/tabula.css'; /* optional */
@import 'tailwindcss';
```

- **ratio-ui first, then Tailwind** (above): your responsive variants stay in
  control. But Tailwind writes its default value for each of its theme
  variables that ratio-ui's CSS uses, after ratio-ui's, and those win. In the standard theme that resets 16
  values: `--font-sans`, `--font-serif` and `--font-mono` (the Source Sans and
  Source Serif stacks fall back to Tailwind's system stacks), `--radius-lg`
  (0.75rem → 0.5rem), `--radius-xl` (1rem → 0.75rem) and the eleven
  `--color-neutral-*` steps. Every token built on them follows: the body and
  display fonts, `--input-radius`, the neutral text colours. A named theme's
  own values are set outside any layer and are not affected; what it takes
  from the standard theme is.
- **Tailwind first, then ratio-ui:** ratio-ui's theme values win, but its
  bundled utilities come later in `@layer utilities`, so equal-specificity
  utilities like `.hidden`, `.flex-col` and `.sr-only` override app-side
  variants that ratio-ui doesn't bundle (for example `xl:flex`, `lg:flex-row`,
  `sm:not-sr-only`).

With ratio-ui first, you can put back the values you rely on in your own
`@theme`, after the Tailwind import; your build then writes ratio-ui's values
instead of Tailwind's defaults:

```css
@theme {
  --font-sans: 'Source Sans 3', ui-sans-serif, system-ui, sans-serif;
  --font-serif: 'Source Serif 4', ui-serif, Georgia, serif;
  --font-mono: ui-monospace, 'SF Mono', 'Cascadia Code', monospace;
  --radius-lg: 0.75rem;
  --radius-xl: 1rem;
  /* and the --color-neutral-* steps from tokens/theme.css, if you use them */
}
```

## Cascade layers

Both stylesheets put their CSS in Tailwind's cascade layers, and state the
order at the top: `@layer properties, theme, base, components, utilities;`.

| Layer | What ratio-ui puts there |
| --- | --- |
| `theme` | the `@theme` variables: colour scales, font stacks, radii, spacing, type sizes |
| `base` | Tailwind's preflight, and in `ratio-ui.css` the page-level styles |
| `components` | every component's stylesheet (`Button.css`, `Card.css`, `Tree.css`, …) |
| `utilities` | the bundled Tailwind utilities |
| none | the tokens: custom properties on `:root`, `[data-theme]`, `[data-color-scheme]` and `.surface-*` |

A later layer beats an earlier one whatever the specificity, and CSS outside
any layer beats them all. So, from weakest to strongest:

1. `base`: preflight, your own `@layer base`
2. `components`: ratio-ui's component defaults, and your own `@layer components`
3. `utilities`: ratio-ui's bundled utilities and your app's Tailwind build
4. your unlayered CSS

That means a utility in a component's `className` overrides its default:

```tsx
<Card className="shadow-none">…</Card>      {/* no default shadow */}
<Button className="shadow-md">Save</Button> {/* replaces --button-shadow */}
```

and a plain rule in your app's own CSS overrides both. Rules you put in
`@layer components` compete with ratio-ui's by specificity and source order.
The tokens stay unlayered, so a theme or a token set on a scope still wins
over everything that reads it.

The layer order is stated in the stylesheet itself, so it holds when
ratio-ui's CSS is imported first, alone, or after your Tailwind entry, which
states the same order. Besides the tokens, two rules are unlayered: the retro
`Console`'s letter-spacing, deliberately, so it applies to every element
inside the console, utilities included; and the `html` colour and background
rule from `tokens/theme.css`.

Up to 2.41 the component stylesheets were unlayered. They beat every utility,
so a `className` such as `shadow-none` on a `Card` had no effect, and they
beat rules your app put in `@layer components`. Unlayered app CSS that relied
on its source order to beat a component default still wins, now regardless
of order.

## Which utility classes are in the bundle

The bundled CSS is generated from ratio-ui's own sources, so it contains the
Tailwind utilities the components use — not the whole of Tailwind. On top of
that, both stylesheets safelist a few whole scales so an app **without a
Tailwind build of its own** has something predictable to lean on:

| Family | Guaranteed |
| --- | --- |
| Spacing | `p`, `px`, `py`, `pt`, `pb`, `pl`, `pr`, `m`, `mx`, `my`, `mt`, `mb`, `ml`, `mr`, `gap` × `0`–`16`, `20`, `24`, `28`, `32`, `40` |
| Stacking | `z-0`, `z-10`, `z-20`, `z-30`, `z-40`, `z-50` |
| Responsive display | `sm:` / `md:` / `lg:` × `block`, `hidden`, `inline`, `flex`, `inline-flex` |
| Grid columns | `grid-cols-1` … `grid-cols-6`, bare and under `sm:` / `md:` / `lg:` |
| Section heights | `min-h-[20vh]` … `min-h-[80vh]` |
| Surface tone | `surface-dark`, `surface-light` |

Anything else (`scroll-mt-*`, `w-*`, colours, other breakpoints, arbitrary
values like `md:grid-cols-[2fr_1fr]`, pseudo-element variants like
`after:absolute`) is present only if a component happens to use it — do not
rely on it. Apps that need utilities beyond the table should run Tailwind
themselves and scan their own sources. Your build then generates Tailwind's own
utilities (`p-4`, `xl:flex`, `bg-red-500`), but not ratio-ui's token
utilities: the `@theme` aliases behind `bg-card` or `text-warning-on` and the
`@utility` rules behind `p-md` or `gap-lg` exist only inside the prebuilt
bundle, and the token CSS is not an export you can import into your build. A
token utility works only if ratio-ui's bundle already contains it, and a
variant of one (`md:bg-card`) usually does not. Use the token in an arbitrary
value instead, `md:bg-(--card)` or `md:p-(--space-m)`; the custom properties
are in the bundle. Whole scales are added here on request; individual classes
are not.

## Known limitations

The CSS entry points behave like this today:

- Your app's Tailwind build and ratio-ui's prebuilt CSS each carry a theme, so
  one overrides the other depending on import order (see
  [Import order](#import-order-when-your-app-runs-tailwind)).
- Your app's Tailwind build cannot generate ratio-ui's token utilities
  (`bg-card`, `p-md` …), only the arbitrary-value form (`bg-(--card)`).
- `components.css` is not free of global CSS: it carries Tailwind's preflight,
  an unlayered `html` colour rule, a `blockquote` rule and the toast animation
  on every React Aria alert dialog (see
  [Component-only styling](#2-component-only-styling-componentscss)).

Before reaching for utilities at all, see whether a layout primitive does the
job: `Stack` (a column or row with `gap`, `align`, `justify`, `wrap`,
`dividers`), `Grid` (equal columns per breakpoint), `Container`, `Section`
and `Box`. They ship their own classes, so they work in an app with no
Tailwind build.

## Token names in the bundle

Every token in `tokens/theme.css` is in the bundle under its own name
(`--primary`, `--text-muted`, `--warning-solid`, `--warning-bg`,
`--warning-text`, …), and the status tokens again under the `@theme` aliases
that the colour utilities use:

| Role | Token | `@theme` alias | Utilities |
| --- | --- | --- | --- |
| Solid | `--warning-solid` | `--color-warning` | `bg-warning`, `text-warning`, `border-warning` |
| Text on solid | `--warning-on-solid` | `--color-warning-on` | `text-warning-on` |
| Tinted background | `--warning-bg` | `--color-warning-bg` | `bg-warning-bg` |
| Tinted border | `--warning-border` | `--color-warning-border` | `border-warning-border` |
| Text on tint | `--warning-text` | `--color-warning-text` | `text-warning-text` |

The same five exist for `success`, `info` and `error`. There is no
`--color-warning-solid`: the solid colour's alias is the bare
`--color-warning`. The numbered scales (`--color-warning-600`) are the
palette the tokens are picked from, not the semantic colour — a theme may
move the semantic token without touching the scale.

## Theming and the flash guard

The light theme is defined on bare `:root`, so **importing the CSS is enough to
get a fully styled, visible page** — the default palette is light and needs no
`data-theme`. Set `data-theme` when you want a different palette (`dark`,
`bureau`, …); it can even be set late without the page ever going blank.

`light` and `dark` are built in. The named themes are separate stylesheets,
so a page only downloads the ones it uses. Import them after the main one:

```typescript
import '@eventuras/ratio-ui/ratio-ui.css';
import '@eventuras/ratio-ui/themes/bureau.css'; // data-theme="bureau"
import '@eventuras/ratio-ui/themes/ink.css';    // data-theme="ink"
import '@eventuras/ratio-ui/themes/tabula.css'; // data-theme="tabula"
```

### Avoiding a flash of the default theme

If you resolve the palette in JS (localStorage / system preference) and apply it
*after* first paint, the page paints light first and then flips — a flash. Two
ways to avoid it:

**1. Set the theme before first paint (recommended).** A blocking inline script
in `<head>` makes the very first paint correct, with no flash and no hidden
page. Set both attributes when you use the light/dark axis, otherwise the page
can still paint light and then flip when `data-color-scheme` lands:

```html
<script>
  // Resolve from storage / system preference, then set the attributes before
  // the page paints.
  //   data-theme        = palette (e.g. "light", "dark", "bureau")
  //   data-color-scheme = light | dark (the mode; the standard theme also
  //                       accepts "dark" as a data-theme value)
  const el = document.documentElement;
  el.setAttribute('data-theme', resolvedTheme);
  if (resolvedScheme) el.setAttribute('data-color-scheme', resolvedScheme);
</script>
```

**2. Opt into the flash guard.** If you can't set the theme before paint, add
`data-theme-loading` to `<html>` in your static markup and set the theme once
resolved:

```css
/* shipped in ratio-ui.css */
html[data-theme-loading]:not([data-theme]):not([data-color-scheme]) { opacity: 0; }
```

The page is hidden only while the flag is present **and** neither theme axis is
set — `data-theme` (palette, and the standard theme's mode) or
`data-color-scheme` (the orthogonal light/dark axis) — so setting either reveals
it even if the flag stays. Apps that never set the flag are never hidden — the
blank-white-page footgun is gone.

**Migration from ≤ 2.x:** the page used to be hidden by default
(`html { opacity: 0 }`) until `data-theme` was set. If you relied on that to
mask a JS-resolved theme, add `data-theme-loading` to keep the same behavior.
If you already set `data-theme` in a blocking `<head>` script, nothing changes.

> **Building your own palette?** See
> [authoring-themes.md](./authoring-themes.md) for the token
> contract and a copy-paste template ([`tokens/theme-template.css`](../src/tokens/theme-template.css)).

## Migration Example

If you're currently using `ratio-ui.css` but want to avoid global styles:

```diff
- import '@eventuras/ratio-ui/ratio-ui.css';
+ import '@eventuras/ratio-ui/components.css';
```

Then add your own global styles as needed in your app.

## Modular Approach

You can also combine imports for maximum control:

```typescript
// Use tokens + your own layout
import '@eventuras/ratio-ui/components.css';

// Or build completely custom by importing individual token files
// (advanced - requires direct file system access to node_modules)
```
