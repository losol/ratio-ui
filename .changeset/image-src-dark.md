---
'@eventuras/ratio-ui': minor
---

`Image` takes `srcDark`: a version of the picture for a dark theme, such as a diagram drawn with light lines. It replaces `src` while the theme is dark, in CSS with no JavaScript, and follows ratio-ui's dark themes rather than the operating system alone. A lazy picture fetches only the version shown. The expanded view of an `expandable` picture swaps the same way, and `expandable.srcDark` goes with a larger `expandable.src`.

```tsx
<Image src="/flow.svg" srcDark="/flow-dark.svg" alt="From symptom to diagnosis" width={660} height={150} expandable />
```
