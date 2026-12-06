---
"@eventuras/ratio-ui-music": patch
---

`music.css` now states Tailwind's full layer order, `properties, theme, base, components, utilities`. When `music.css` was imported before ratio-ui's or the app's Tailwind CSS, Tailwind's `properties` layer landed above `utilities`, so its fallback defaults for `--tw-*` variables could override utilities such as `shadow-md` in older Safari and Firefox, where Tailwind sets those defaults without `@property`.
