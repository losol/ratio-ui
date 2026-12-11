---
'@eventuras/ratio-ui': minor
---

`ProgressRing` takes `thresholds` and `valueText` (both beta), so it can show a score against a pass mark.

A threshold is a point on the ring, given as a fraction of `max`. With a `color` it recolours the fill once the value reaches it; the threshold with the highest `from` at or below the current fraction wins, as on `Meter`. With `mark` it draws a tick across the ring there, whether or not the value has reached it. One threshold can do both:

```tsx
<ProgressRing
  value={4}
  max={5}
  color="neutral"
  thresholds={[{ from: 0.8, color: 'success', mark: true }]}
  label="Result"
  valueText="4 of 5 correct, passed"
>
  <span className="text-2xl font-bold">4 of 5</span>
  <span className="text-xs text-(--text-muted)">Passed</span>
</ProgressRing>
```

`valueText` is what a screen reader says instead of the bare number (`aria-valuetext`). Colour alone tells some readers nothing, so say the outcome there and in the ring's content.

A ring with a mark is drawn 3px smaller in radius, so the tick can reach past both of its edges. Rings without `thresholds` are unchanged. The `ProgressRingProps`, `ProgressRingThreshold` and `ProgressColor` types are now exported from `@eventuras/ratio-ui/visuals/Progress`.
