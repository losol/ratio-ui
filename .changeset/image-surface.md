---
'@eventuras/ratio-ui': minor
---

`Image` takes `surface`. `surface="light"` puts a light neutral behind the picture in every theme, so a transparent picture with dark lines, such as an ECG strip or a diagram, stays readable in a dark theme. It is the same `--image-stage-bg` the expanded view uses, so a theme can adjust both at once. The default, `transparent`, renders as before.

```tsx
<Image src="/ecg.png" alt="ECG, lead II" width={720} height={180} surface="light" expandable />
```
