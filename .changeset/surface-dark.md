---
'@eventuras/ratio-ui': minor
---

`Section`, `Container` and `Navbar` take `surface="dark"`, as `Hero` and `Footer` already do: a dark token scope with a deep `--color-primary-950` fill. A background of your own replaces the fill and keeps the scope: a `bg-*` class in `className`, `color`, or on `Navbar` `bgColor`, `glass` or `elevated`.

`dark` on `Section`, `Container`, `Navbar` and `Hero` is deprecated and still works as before, as a dark scope with no fill. If you pass `dark` together with a background of your own, switch to `surface="dark"` and nothing changes. With no background of your own, use `className="surface-dark"` for the scope alone. The types `SectionSurface`, `ContainerSurface` and `NavbarSurface` are exported, and `Container` now exports `ContainerProps`.
