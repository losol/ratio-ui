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

The controls do not depend on a form library. `TextField` takes an `errors`
map keyed by input name, typed so that `formState.errors` from
`react-hook-form` fits as-is (`FieldErrorMap` in `Input/InputProps.ts`).
