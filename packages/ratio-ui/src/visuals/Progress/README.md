# Progress

Animated progress components for displaying scores, completion, or other values relative to a maximum.

## Components

### ProgressRing

Circular gauge with content centered inside the ring.

```tsx
import { ProgressRing } from '@eventuras/ratio-ui/visuals/Progress';

<ProgressRing value={50.4} max={70} color="primary" size={100} strokeWidth={7}>
  <span className="text-xl font-bold">50.4</span>
  <span className="text-xs text-(--text-muted)">of 70</span>
</ProgressRing>
```

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `value` | `number` | — | Current value |
| `max` | `number` | `100` | Maximum value |
| `color` | `ProgressColor` | `'primary'` | Semantic name or CSS color value. The fill's colour until a threshold takes over |
| `thresholds` | `ProgressRingThreshold[]` | — | Points where the fill changes colour (`color`) or the ring gets a tick (`mark`). Beta |
| `valueText` | `string` | — | What a screen reader says instead of the bare number. Beta |
| `size` | `number` | `120` | Outer diameter in px |
| `strokeWidth` | `number` | `8` | Arc thickness in px |
| `roundCaps` | `boolean` | `false` | Round the arc ends |
| `aria-label` | `string` | — | Accessible name (falls back to `"{value} of {max}"`) |
| `aria-labelledby` | `string` | — | Id of a visible element that names the ring; takes precedence over `aria-label` |
| `label` | `string` | — | Deprecated: use `aria-label` |
| `children` | `ReactNode` | — | Content centered in the ring |
| `className` | `string` | — | Additional classes on wrapper |

#### Thresholds

A threshold is a point on the ring, given as a fraction of `max`. With a `color` it recolours the fill once the value reaches it; the threshold with the highest `from` at or below the current fraction wins. With `mark` it draws a tick there, reached or not. One threshold can do both, which is a score against a pass mark:

```tsx
<ProgressRing
  value={4}
  max={5}
  color="neutral"
  thresholds={[{ from: 0.8, color: 'success', mark: true }]}
  aria-label="Result"
  valueText="4 of 5 correct, passed"
>
  <span className="text-2xl font-bold">4 of 5</span>
  <span className="text-xs text-(--text-muted)">Passed</span>
</ProgressRing>
```

Colour alone tells some readers nothing. Say the outcome in the ring's content and in `valueText` too.

### ProgressBar

Horizontal bar with optional label and value display.

```tsx
import { ProgressBar } from '@eventuras/ratio-ui/visuals/Progress';

<ProgressBar value={52} max={70} color="primary" label="Your score" />
```

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `value` | `number` | — | Current value |
| `max` | `number` | — | Maximum value |
| `color` | `ProgressColor` | `'primary'` | Semantic name or CSS color value |
| `height` | `number` | `8` | Height in px |
| `label` | `string` | — | Text above left side |
| `showValue` | `boolean` | `true` | Show `value / max` above right side |
| `className` | `string` | — | Additional classes on wrapper |

## Which one should you use?

- **ProgressRing** when the value is the central focus — typically a single key metric in a dashboard or card. The ring carries visual weight and works well standalone.
- **ProgressBar** when showing progress in a list, table, or as part of a denser layout. Takes less vertical space and scales naturally with width.

They pair well together: a ring as the "hero" element at the top, with bars for the details below.

## Color usage

Both components accept a `color` prop. Use the semantic names: they resolve to the tokens the theme sets, so they follow the theme and its light or dark scheme. The tracks use the theme's `--border-1`.

```tsx
// Semantic names (recommended)
color="primary"    // default, the theme's --primary
color="success"    // complete, good result
color="warning"    // partial, needs attention
color="error"      // low, critical
color="info"
color="neutral"    // the theme's --text-subtle

// Raw CSS values pass through unchanged
color="var(--accent)"
color="#188097"
```

Avoid hardcoding hex values unless the color is outside the design system (e.g. external branding).

## Accessibility

- `ProgressRing` uses `role="meter"` with `aria-valuenow`, `aria-valuemin`, and `aria-valuemax`, plus `aria-valuetext` from `valueText`.
- `ProgressBar` uses `role="progressbar"` with the same aria attributes.
- Ring content (`children`) is visible to screen readers. Make sure it reads well as plain text.

## Animation

`ProgressRing`, `ProgressBar` and `Meter` fill in from 0 to the actual value on mount with a CSS animation (`Progress.css`), and run later value changes through a CSS transition. No client code is involved, so they render from React Server Components, and the server-rendered markup already carries the real value.

When the reader asks for reduced motion (`prefers-reduced-motion: reduce`), the animation and the transition are off: the fill shows its value at once, on mount and when it changes. There is no prop to turn the animation off otherwise.
