---
'@eventuras/ratio-ui': minor
---

`Select`: `value`, `defaultValue` and `onChange` are the current props again, and `selectedKey`, `defaultSelectedKey` and `onSelectionChange` are now the deprecated ones.

React Aria has deprecated `selectedKey`, `defaultSelectedKey` and `onSelectionChange` on its `Select` in favour of `value`, `defaultValue` and `onChange`. ratio-ui had gone the other way, and the 3.0 upgrade guide told you to move to the names React Aria is retiring. `Select` now follows React Aria: `value` (a `string`, or `null` for no selection), `defaultValue` and `onChange(value: string | null)`, passed straight to React Aria's current props.

Nothing stops working. `selectedKey`, `defaultSelectedKey` and `onSelectionChange` behave as before, with a deprecation warning in your editor. If you pass both forms, `selectedKey` wins over `value` and `defaultSelectedKey` over `defaultValue`, as in earlier 2.x releases, and both `onChange` and `onSelectionChange` fire. If you never moved off `value` and `defaultValue`, they are no longer deprecated; use `onChange` for the handler.

`PhoneInput`'s country picker uses React Aria's current `ComboBox` props too. Its own props do not change; the one difference is that picking the country that is already selected no longer calls `onChange` a second time with the same number.

The 3.0 upgrade guide also names the chat components by their exports (`ChatLog`, `ChatUsers`, `ChatMessageCard`), names `Navbar.Toggle` (not `Navbar`) as the component with the deprecated `ariaLabel`, and `Menu.ThemeToggle` for `lightLabel` and `darkLabel`.

`Select`'s list is now at least as wide as its trigger. The width class was written in Tailwind 3 syntax and produced no valid CSS, so the list shrank to its longest option (124px under a 280px trigger in the basic example).
