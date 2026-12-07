---
'@eventuras/ratio-ui': patch
---

Fix components that broke, or lost their styling, when rendered from a React Server Component.

Checked in a Next.js 16 app router build, rendering each component from a server page:

- **Lost classes, no error.** `<Link variant="button-…">` and `Announcement.Action` rendered as bare `<a>` tags: they read `buttonStyles` / `buttonSizes` from the client `Button` module, which a server component only sees as a client reference. The class maps now live in a module without `'use client'`.
- **Build or prerender failures.** Importing `Menu`, `Dialog`, `AlertDialog`, `Drawer`, `FileDrawer`, `FileUpload`, `ProgressBar`, `ProgressRing`, `SplitButton`, `ToggleButton`, `NumberField`, `Setting`, `RadioGroup`, `toast`, `forms/Autocomplete` or the `forms` barrel from a server component failed the build. The interactive modules are now marked `'use client'`. `Setting` and `RadioGroup` stay server components: `Setting` no longer pulls in React Aria for a class string, and `RadioGroup` moved its change handler into a small client part, so it works from a server component when `onChange` is a server function. `CartLineItem` did the same for its remove and quantity handlers.
- **`TextField` and `ErrorBoundary`.** `TextField` always set a ref on its input, which a server component may not do, so a server page failed at prerender; it now passes the caller's ref through and sets none otherwise. `ErrorBoundary` is a class component and is now marked `'use client'`, so it can wrap server-rendered children.
- **Wrong layout from a server component.** `Navbar.Row` / `Navbar.Collapse`, `Button.Avatar`, `Menu.Trigger` / `Menu.Header` and `Drawer.Header` were found by `child.type` inside the client root, which receives a server component's children as lazy elements. The check now runs in the server-safe wrapper, so rows stack, the avatar pill tightens, the menu header sits above the list, and a drawer with a header shows one close button, from server and client components alike.
- **`ProgressBar`, `ProgressRing` and `Meter`** now animate in with CSS instead of a state flag, so they render on the server and the server markup shows the real value instead of an empty bar until hydration. The animation timing is unchanged. `Meter` is no longer a client component, so `meterTone` can be called from a server component.
- `Dialog.Content`, `Dialog.Footer`, `Drawer.Body`, `Drawer.Footer`, `Menu.Header` (with its `Name` / `Email` / `Role`) and `Menu.Chevron` are now plain server components; the other parts are client components that a server component can render with server-rendered children.

The package build now runs `check:server-graph`, which fails when a module reachable from a public entry without crossing a `'use client'` boundary uses hooks, `createContext`, React Aria, an inline event handler, or reads a value from a client module.
