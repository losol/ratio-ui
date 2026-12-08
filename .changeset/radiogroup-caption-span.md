---
'@eventuras/ratio-ui': patch
---

`RadioGroup` renders its group caption as a `<span>` instead of a `<label>`. The caption names the radio group through `aria-labelledby` and labels no single control, so a `<label>` was the wrong element. It looks the same.
