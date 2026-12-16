---
'@eventuras/ratio-ui': minor
---

`ProductCard` takes its button text from `labels.addToCart`; `buttonText` still works but is deprecated and goes in 3.0. When both are passed, `labels.addToCart` wins. `AlertDialog` takes `labels.confirm`, a function of the phrase, to translate the accessible name of the type-to-confirm input. Both fall back to English.
