# Forms

Form controls and field helpers for `@eventuras/ratio-ui`. Most controls are
built on [React Aria Components](https://react-spectrum.adobe.com/react-aria/).
Examples and states live in the Storybook stories next to each control.

## Imports

`@eventuras/ratio-ui/forms` exports every control and helper in this folder
except `PhoneInput`:

```tsx
import { TextField, Select, Switch, Form } from '@eventuras/ratio-ui/forms';
```

Each control folder with an `index.ts` is also its own entry,
`@eventuras/ratio-ui/forms/<Folder>`:

| Entry | Exports |
| --- | --- |
| `forms/Autocomplete` | `AutoComplete`, plus the parts to compose one: `Input`, `Label`, `ListBox`, `ListBoxItem`, `SearchField`, `TextField` (the last two straight from React Aria) |
| `forms/ChoiceGroup` | `ChoiceGroup` (beta), with its parts as statics: `ChoiceGroup.Item`, `ChoiceGroup.ItemLabel` and so on |
| `forms/Counter` | `Counter` |
| `forms/ErrorSummary` | `ErrorSummary`, with `ErrorSummary.Title`, `ErrorSummary.Description` and `ErrorSummary.Item` |
| `forms/FileUpload` | `FileUpload` |
| `forms/Input` | `PhoneInput` only. `Input`, `TextField` and `Checkbox` come from `forms` |
| `forms/Knob` | `Knob`, `knobToNormal`, `knobFromNormal` |
| `forms/ListBox` | `ListBox`, `ListBoxItem` |
| `forms/NumberField` | `NumberField` |
| `forms/Patchbay` | `Patchbay` |
| `forms/RadioGroup` | `RadioGroup` |
| `forms/SearchField` | `SearchField` |
| `forms/Select` | `Select` |
| `forms/Setting` | `Setting` |
| `forms/Switch` | `Switch` |
| `forms/ToggleGrid` | `ToggleGrid`, `toggleGridKey` |

`common/` (`Form`, `Fieldset`, `Label`) and `styles/` (`formStyles`) have no
entry of their own; use `forms`.

The controls do not depend on a form library. Every field takes `errorMessage`
(the text) and `isInvalid` (the state); a message implies invalid. Pass either
form library's output the same way:

```tsx
<TextField name="email" errorMessage={state.errors?.email} />                // React 19 useActionState
<TextField name="email" errorMessage={formState.errors.email?.message} />    // react-hook-form
```

`TextField` and `PhoneInput` still take the old `errors` map until 3.0
(`FieldErrorMap` in `Input/InputProps.ts`); `errorMessage` wins when both are given.

## Error summary

After a failed submit, show the errors twice: on each field, and in an
`ErrorSummary` above the form. The summary takes focus when it appears, so a
screen reader announces it, and each item links to its field
([WCAG 3.3.1](https://www.w3.org/WAI/WCAG22/Understanding/error-identification)).

```tsx
<ErrorSummary>
  <ErrorSummary.Title>There are 2 problems</ErrorSummary.Title>
  <ErrorSummary.Item href="#email">Enter a valid email address</ErrorSummary.Item>
  <ErrorSummary.Item href="#name">Enter your name</ErrorSummary.Item>
</ErrorSummary>
```

It renders nothing without items, so it can stay in the form. It focuses
itself once, when it mounts; give it a new `key` per submit to focus it again
while it stays up. A link focuses its field and scrolls the field's label into
view. A link to a group's container, such as a `fieldset`, focuses the group's
first control.
