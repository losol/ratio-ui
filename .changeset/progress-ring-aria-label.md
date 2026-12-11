---
'@eventuras/ratio-ui': minor
---

`ProgressRing` takes its accessible name through the native `aria-label`, or `aria-labelledby` to point at a visible element that names it, as `Meter` does. The `label` prop still works but is deprecated and will be removed in 3.0; replace it with `aria-label`:

```diff
- <ProgressRing value={4} max={5} label="Result" />
+ <ProgressRing value={4} max={5} aria-label="Result" />
```

`aria-labelledby` wins over `aria-label`, and `aria-label` over `label`. With none of them the ring is still named "{value} of {max}". `ProgressBar` is unchanged: its `label` is visible text.
