# Upgrading to ratio-ui 3.0

3.0 is a cleanup release: it removes the APIs that 2.x marked `@deprecated`
and moves the standard theme's dark mode onto `data-color-scheme`. Nothing
in 3.0 is new — every replacement below already ships in 2.x.

So you can migrate **before** 3.0 is out: work through this guide on the
latest 2.x, until your build shows no deprecation warnings. Then the upgrade
to 3.0 is a version bump.

## 1. Find what you use

Your editor strikes through deprecated APIs. To list them all, turn on
[`@typescript-eslint/no-deprecated`](https://typescript-eslint.io/rules/no-deprecated/)
(it needs type-aware linting):

```js
// eslint.config.js
rules: {
  '@typescript-eslint/no-deprecated': 'warn',
},
```

Run the linter, fix each warning with the tables below, and the code is ready
for 3.0.

## 2. Dark mode: `data-color-scheme`

The standard theme puts light and dark in the palette attribute today
(`data-theme="light|dark"`). The named themes (`bureau`, `tabula`, `ink`) use
two attributes: `data-theme` for the palette, `data-color-scheme` for light or
dark. 3.0 moves the standard theme onto the same two attributes and drops the
`data-theme="dark"` selector.

The new attribute works already in 2.x — the dark tokens and the `dark:`
variant match both. Switch whatever sets the attribute (a theme toggle, a
cookie read on the server, an inline script that avoids the flash):

```diff
- <html data-theme="dark">
+ <html data-color-scheme="dark">

- <html data-theme="light">
+ <html data-color-scheme="light">
```

Leave `data-theme` unset for the standard palette, or set it to a named theme:
`<html data-theme="bureau" data-color-scheme="dark">`. Your own themes follow
[authoring-themes.md](authoring-themes.md).

## 3. Button: `onPress` and `isDisabled`

| 2.x | Use instead |
| --- | --- |
| `onClick` | `onPress` |
| `disabled` | `isDisabled` |
| `ariaLabel` | `aria-label` |

`Button` is a React Aria button, so `onPress` gets a
[`PressEvent`](https://react-spectrum.adobe.com/react-aria/usePress.html), not
a mouse event. It fires for mouse, touch, keyboard and screen readers alike,
and it fires once. Most handlers move over as they are. Look twice at
handlers that use the event:

- `PressEvent` has no `preventDefault()`. A submit button submits through
  `type="submit"` and the form's `onSubmit`; prevent the default there.
- It has no `stopPropagation()` either, and needs none: a press does not
  propagate to a parent press handler unless you call
  `e.continuePropagation()`.
- It has `target`, `pointerType`, the modifier keys and `x`/`y` — no
  `currentTarget`, `button` or `nativeEvent`.

## 4. Props renamed or moved

### Built-in text moves into `labels`

Components that render their own text take a `labels` object. Each entry falls
back to English, so pass only what you translate.

| Component | 2.x prop | Use instead |
| --- | --- | --- |
| `Announcement` | `dismissLabel` | `labels.dismiss` |
| `ChatLog` | `reactionsLabel` | `labels.reactions` |
| `ChatUsers` | `onlineLabel`, `awayLabel` | `labels.online`, `labels.away` (functions of the count) |
| `ChatUsers` | `youLabel`, `opLabel` | `labels.you`, `labels.op` |
| `CommandPalette` | `emptyMessage` (with `{query}`) | `labels.empty` (a function of the query) |
| `Console` | `countLabel` | `labels.count` |
| `FileDrawer` | `downloadLabel`, `closeLabel` | `labels.download`, `labels.close` |
| `FileUpload` | `dropzoneLabel`, `buttonLabel` | `labels.dropHint`, `labels.browse` (strings only: `dropzoneLabel` took a node, so a JSX label has to become text) |
| `Lookup` | `emptyState`, `minCharsMessage` | `labels.empty`, `labels.minChars` |
| `Menu.ThemeToggle` | `lightLabel`, `darkLabel` | `labels.light`, `labels.dark` |
| `Panel` | `dismissLabel` | `labels.dismiss` |
| `Pagination` | `labels.navigation` | `aria-label` on `Pagination` |
| `ProductCard` | `buttonText` | `labels.addToCart` |

### `ariaLabel` becomes `aria-label`

`ActionButton`, `Avatar`, `Button`, `CopyButton`, `Navbar.Toggle` and
`ThemeToggle` take the native `aria-label`.

### React Aria names

| Component | 2.x prop | Use instead |
| --- | --- | --- |
| `Menu.Button` | `onClick` | `onAction` |
| `Select` | `selectedKey`, `defaultSelectedKey` | `value`, `defaultValue` |
| `Select` | `onSelectionChange(value)` | `onChange(value)` (same argument: the value, or `null` when cleared) |
| `Select` | `disabled`, `required` | `isDisabled`, `isRequired` |
| `SplitButton` | `onClick` | `onPress` (a `PressEvent`, as on `Button`) |
| `SplitButton` | `disabled` | `isDisabled` |
| `SplitButton` actions | `onClick` | `onAction` |
| `ToggleButtonGroup` | `value` | `selectedKeys` (an iterable of keys) |
| `ToggleButtonGroup` | `onChange(value)` | `onSelectionChange(keys: Set<Key>)` |

If you already moved `Select` to `selectedKey`, `defaultSelectedKey` and
`onSelectionChange` on the advice of an earlier version of this guide: React
Aria has since deprecated those names on its `Select` in favour of `value`,
`defaultValue` and `onChange`, so ratio-ui follows it and the names move back.
Both forms work in 2.x. If you never moved, `value` and `defaultValue` are the
current names: keep them, and use `onChange` for the handler. If you pass both, `selectedKey` wins over `value`,
`defaultSelectedKey` over `defaultValue`, and both handlers fire.

### React Aria props `Select` and `SearchField` stop passing on

`Select` and `SearchField` took every prop of the React Aria component they are
built on, so React Aria's internals were part of their API. In 3.0 they take
only the props ratio-ui declares, plus DOM events, `data-*` and `aria-*`. The
props below go. Each still works in 2.x and is marked deprecated.

| Component | 2.x prop | Use instead |
| --- | --- | --- |
| `Select` | `selectionMode`, `shouldCloseOnSelect` | nothing — `Select` picks one value |
| `Select` | `disabledKeys` | `disabled: true` on the option |
| `Select`, `SearchField` | `validate`, `validationBehavior` | your own validation, passed to `Select` with `errorMessage` |
| `Select`, `SearchField` | `excludeFromTabOrder` | nothing — a field stays in the tab order |
| `Select` | `allowsEmptyCollection` | nothing |
| `Select`, `SearchField` | `slot`, `render` | nothing — they are internal to the component |
| `SearchField` | `type` | nothing — it is `type="search"`; use `TextField` for other inputs |

### Other props

| Component | 2.x prop | Use instead |
| --- | --- | --- |
| `ChatLog`, `ChatMessageCard` | `linkAs` | `LinkComponent` |
| `CommandPalette` item | `descriptionHtml` | `description` + `highlights` (character ranges, rendered as `<mark>`; no HTML is injected) |
| `Container` | `dark` | `surface="dark"` |
| `CopyButton` | `withLabel` | `showLabel` |
| `Footer` | `dark` | `surface="dark"` |
| `Hero` | `dark` | `surface="dark"` |
| `Navbar` | `dark` | `surface="dark"` |
| `Panel` | `variant="alert"` | `accent="flush"` (`surface` defaults to `filled`) |
| `Panel` | `variant="callout"` | `surface="outline"` |
| `Panel` | `variant="notice"` | nothing — it is the default |
| `PhoneInput` | `errors` (a map keyed by `name`) | `errorMessage` and `isInvalid` |
| `ProgressRing` | `label` (the accessible name) | `aria-label` |
| `Section` | `dark` | `surface="dark"` |
| `TextField` | `errors` (a map keyed by `name`) | `errorMessage` and `isInvalid` |
| `Unauthorized` | `homeUrl` | nothing — it was never rendered; delete it |

The `PanelVariant` type goes with `variant`.

`dark` on `Container`, `Hero`, `Navbar` and `Section` set a dark scope with
no fill: the background had to come from you. `surface="dark"` sets the same
scope and a `--color-primary-950` fill, which a background of your own
replaces (a `bg-*` class in `className`, `color`, Navbar's `bgColor`,
`glass` or `elevated`, Hero's background image). If you passed `dark` with
a background of your own, as most do, switch to `surface="dark"` and nothing
changes. If you passed it with no background, over a dark parent, use
`className="surface-dark"` for the scope alone.

### `testId` becomes `data-testid`

`testId` is deprecated on every component that has it. Pass `data-testid`
instead: components pass HTML attributes (`id`, `data-*`, `aria-*`, event
handlers) through to their root element, so it lands there. Where `testId`
went on another element than the root, the table says where it went and
where `data-testid` lands now.

| Component | `testId` went on | `data-testid` lands on |
| --- | --- | --- |
| `DescriptionList.Description` | the inner `<dd>` | the wrapping `<div>` |
| `Select` | the trigger button | the wrapper `<div>` around the label and the trigger |
| `NumberField` | the root, and `<testId>-decrement`, `<testId>-input` and `<testId>-increment` on its parts | the root only: the parts get no id |
| `Counter` | the root, and `<testId>-decrement` and `<testId>-increment` on its buttons | the root only: the buttons get no id |
| `Shelf` | the root, and `<testId>-ghost` on the drag ghost | the root only: the ghost gets no id |
| `Surface.Column`, `Surface.Rows`, `Surface.Grid` | the root, and `<testId>-zone` on the drop zone | the root only: the zone gets no id |

`CartLineItem` has `testIdPrefix` instead of `testId`. It gave the quantity
field `<testIdPrefix>-quantity-<productId>` (by default `cart-item-quantity-<productId>`)
and is deprecated too. Pass `data-testid` to the line item, and find the
quantity field inside it by role. In 3.0 the quantity field gets no id, and a
custom `QuantityField` receives `data-testid` instead of `testId`.

## 5. Components renamed

| 2.x | Use instead |
| --- | --- |
| `NavList` | `SectionNav`. Items are `{ id, title }` and link to `#id`; it is sticky with a `top` offset, marks the current section with `aria-current` and renders plain anchors (no `LinkComponent`). |
| `TreeView` (`tree`) | `NavTree` (`items`). `TreeViewNode` is `NavTreeItem`, `TreeViewProps` is `NavTreeProps`. |

## 6. `TextField` accepts only declared props

The `InputProps` and `InputFieldProps` types (exported from `forms`, behind
`TextField`) carry an index signature, `[x: string]: any`, that lets any prop
through unchecked. 3.0 removes it. Native input attributes, `data-*`
attributes and the documented props stay valid; anything else is a type
error, so typos surface. `TextField` passes undeclared props on to the
`<input>` or `<textarea>`, so one that stops compiling may still be doing
something: check each one. A misspelling or a prop meant for another
component can go; an attribute the input needs has to be passed in a way the
types accept (for example a `data-*` attribute) or reported, so it can be
declared.

## What does not change

- The package names, entry points and CSS files (`@eventuras/ratio-ui/ratio-ui.css`,
  `@eventuras/ratio-ui/themes/*.css`).
- Component behaviour where you already use the new props.
- Components marked `@beta` (the chat family) may still change in a minor;
  this guide lists only what 3.0 removes.
