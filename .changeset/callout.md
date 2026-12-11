---
'@eventuras/ratio-ui': minor
---

`Callout` (beta) is a new component in `@eventuras/ratio-ui/core/Callout`: a few lines set apart from the text around them, with a coloured edge, an icon and a label. Its `type` is one of GitHub's five alert types (`note`, `tip`, `important`, `warning`, `caution`) and picks the colour, the icon and the title.

```tsx
<Callout type="tip">Arrow keys move between the answers.</Callout>
<Callout type="note">
  <Callout.Title as="h3">Remember</Callout.Title>
  A mean is pulled by its extremes; a median is not.
</Callout>
```

The title is the type's label, and `labels` translates the five (each falls back to English). A `Callout.Title` among the children replaces it with one of your own, which can hold a link or a badge, and its `as` makes it a heading. `icon` replaces the icon, and `size` and the spacing props are `Panel`'s.

It is `Panel` with the choices made (a flush edge, a transparent surface, no live-region role), and it is a Server Component. For a footer with actions, a disclosure or a filled surface, compose `Panel` itself.
