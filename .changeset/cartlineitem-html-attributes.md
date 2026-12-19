---
'@eventuras/ratio-ui': minor
---

`CartLineItem` passes HTML attributes (`id`, `className`, `data-testid`, `aria-*`) and `ref` to its root `<div>`. `testIdPrefix` is deprecated: pass `data-testid` to the line item instead. A custom `QuantityField` now also receives `data-testid`; its `testId` is deprecated and still passed until 3.0.
