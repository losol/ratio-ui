# @eventuras/ratio-ui

Ratio UI is the core Eventuras React component library. It provides design
tokens, global CSS, layout primitives, forms, and reusable UI components built
for product interfaces.

## Installation

```bash
pnpm add @eventuras/ratio-ui
```

Install the React peer dependencies in your app:

```bash
pnpm add react react-dom
```

Other runtime dependencies used by the package are declared as package
dependencies and are installed transitively.

## Styling

Import Ratio UI CSS once from your application entry point or root layout:

```tsx
import '@eventuras/ratio-ui/ratio-ui.css';
```

This includes the design tokens, Tailwind-generated component utilities, and
global page styles. See [`docs/css-exports.md`](docs/css-exports.md) for the
available CSS entry points and theme initialization requirements.

If your app also imports `tailwindcss`, the import order matters, and each
order has a cost today: with ratio-ui first, Tailwind resets some of ratio-ui's
theme values (font stacks, two radii, the neutral scale); with Tailwind first,
ratio-ui's bundled utilities beat your responsive variants. Your Tailwind build
also cannot generate ratio-ui's token utilities such as `bg-card` or `p-md`.
[`docs/css-exports.md`](docs/css-exports.md#import-order-when-your-app-runs-tailwind)
explains both and how to work around them. The usual setup:

```css
@import '@eventuras/ratio-ui/ratio-ui.css'; /* or components.css */
@import '@eventuras/ratio-ui/themes/tabula.css'; /* optional */
@import 'tailwindcss';
```

Brand fonts are opt-in:

```tsx
import '@eventuras/ratio-ui/fonts.css';
```

## Component Imports

Ratio UI favors direct subpath imports for components instead of a large root
barrel:

```tsx
import { Button } from '@eventuras/ratio-ui/core/Button';
import { Card } from '@eventuras/ratio-ui/core/Card';
import { Dialog } from '@eventuras/ratio-ui/layout/Dialog';
import { TextField } from '@eventuras/ratio-ui/forms';
```

## Local Development

From the repository root:

```bash
pnpm install
pnpm storybook
```

Storybook runs on <http://localhost:6006>. It is configured at the repository
root (`.storybook/`), not in this package.

Package scripts:

```bash
pnpm --filter @eventuras/ratio-ui build
pnpm --filter @eventuras/ratio-ui lint
```

Tests run from the repository root with Vitest:

```bash
pnpm exec vitest run --project ratio-ui  # this package's unit tests (tests/)
pnpm exec vitest --project ratio-ui      # the same, in watch mode
pnpm test:storybook                      # Storybook play tests, in Chromium
```

## Source Layout

```text
src/core/       General UI primitives
src/forms/      Form controls and field helpers
src/layout/     Layout primitives and overlays
src/blocks/     Larger composed sections and states
src/pages/      Page-level components
src/tokens/     CSS and TypeScript design tokens
src/visuals/    Visual and progress components
src/commerce/   Commerce-specific UI components
src/console/    Console layout components
src/toast/      Toast queue, renderer, and hook
src/shelf/      Shelf: a palette of tiles to drag, tap or press onto a work surface, and useShelfSurface()
src/fx/         Visual effects (bursts, lightning, ambient weather, occasion presets): play() and useFx()
```

Component examples live in `*.stories.tsx` files next to the component source.
Longer package-level notes live in [`docs`](docs).

## Theme Notes

Ratio UI themes are CSS custom properties. Custom theme authoring is documented
in [`docs/authoring-themes.md`](docs/authoring-themes.md), with the built-in
Bureau theme documented in [`docs/bureau-theme-spec.md`](docs/bureau-theme-spec.md).
The quiet, near-black `ink` theme (`data-theme="ink"`, pin
`data-color-scheme="dark"` for always-ink) lives in
[`src/themes/ink.css`](src/themes/ink.css). The `tabula` theme — the printed
sheet: white sheets in thick petrol frames, no rounded corners — is documented
in [`docs/tabula-theme-spec.md`](docs/tabula-theme-spec.md).

The named themes are opt-in, so pages that don't use them don't download
them. Import the ones you use after the main stylesheet:

```css
@import '@eventuras/ratio-ui/ratio-ui.css';
@import '@eventuras/ratio-ui/themes/bureau.css';
```

If you import `ratio-ui.css` or `components.css`, set `data-theme` on `<html>`
before first paint. The CSS export guide includes a small initialization
example.

## License

Licensed under the [Mozilla Public License 2.0](LICENSE)
(`MPL-2.0`). Copyright (c) 2026 Losol AS.

### Ambient effects and occasions (beta)

Import from `@eventuras/ratio-ui/fx`; the pure model is also exported from
`@eventuras/ratio-ui-core/fx`. See [the effects guide](docs/fx.md) for budgets,
lifecycle, motion rules and occasion preset choices.
