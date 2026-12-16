---
'@eventuras/ratio-ui': minor
---

`Announcement`, `Avatar`, `ButtonGroup`, `Card`, `CopyButton`, `DescriptionList` (and its `Item`, `Term`, `Definition` and `Description`), `EmptyState`, `Flowchart`, `Heading`, `Lead`, `Menu` (`Menu.Trigger`, `Menu.Link`, `Menu.Button`, `Menu.Option`), `ProductCard`, `RowTable`, `SaveStatus`, `SplitButton`, `Strip`, `Tabs`, `Text`, `Timeline` (and its `Group` and `Item`), `ToggleButtonGroup` and `ValueTile` pass HTML attributes (`id`, `data-*`, `aria-*`, event handlers) through to their root element. `testId` is deprecated on all of them in favour of `data-testid`, still works, and goes in 3.0. `ProductCard` now merges a `className` you pass with its own classes instead of ignoring it.
