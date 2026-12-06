---
'@eventuras/ratio-ui': minor
---

Put the component styles of `@eventuras/ratio-ui` in the `components` cascade layer, so a utility in a `className` overrides a component's default.

- Every component stylesheet (`Button.css`, `Card.css`, `Tree.css`, `Console.css`, …) is now in `@layer components`, below Tailwind's `utilities`. Until now they were unlayered and beat every utility: `<Card className="shadow-none">` kept its shadow, `<Button className="shadow-md">` stayed flat. Both now work. The tokens stay unlayered.
- `ratio-ui.css` and `components.css` state the layer order `properties, theme, base, components, utilities` themselves, so it holds whether ratio-ui is imported before, after or without the app's own Tailwind.
- What an app may notice: its own rules in `@layer components` now compete with ratio-ui's by specificity and order instead of always losing, and utilities it already passed in `className` that used to be ignored now apply. Unlayered app CSS still beats the component styles, now regardless of source order.
- Visible changes that come with it: a `Card` with `hoverEffect` and a shadow now shows its hover glow, which the default shadow used to hide; the focus ring of `Announcement.Action` now shows; a `Blockquote` takes the padding and alignment utilities in its `className`.
- Inside the components, styles that relied on beating their own utilities moved: the `Card` accent stripe and featured frame, the `Console` level and tag chips, the `CodeBlock` copy and wrap buttons, the `Hero` field's bottom edge, the `Timeline` gutter and the `Footer` publisher link render as before. The retro `Console`'s letter-spacing stays unlayered, as it applies to every element inside it.
