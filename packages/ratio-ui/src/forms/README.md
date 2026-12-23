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
| `forms/SmsField` | `SmsField` (beta) |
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

## Native form submission

The fields work in a plain `<form>`: give a field a `name` and its value is in
the `FormData` when the form submits. That is all React 19 needs for
`<form action={fn}>`, `useActionState` and server actions, with no form
library. Start a field from `defaultValue` (`defaultSelected`, `defaultChecked`
or `defaultSelectedKeys` where the name says so): React 19 resets an
uncontrolled form after its action runs, so pass the submitted values back as
the defaults.

| Field | Submits under `name` | Start value |
| --- | --- | --- |
| `TextField` (also `multiline`) | the text | `defaultValue` |
| `Checkbox` | `value` (default `on`) when checked, nothing when not | `defaultChecked` |
| `Switch` | `value` (default `on`) when on, nothing when off | `defaultSelected` |
| `RadioGroup` | the chosen option's `value` | none: controlled with `value` |
| `ChoiceGroup` | the chosen item's `value`; with `selectionMode="multiple"` one entry per item (`getAll`) | `defaultValue` |
| `Select` | the chosen option's `value` (its key, not its label) | `defaultValue` |
| `NumberField` | the plain number as a string (`1234.5`, not `kr 1 234,50`) | `defaultValue` |
| `PhoneInput` | the full international number, `+4712345678` (not the national part) | `defaultValue` (full number) |
| `SearchField` | the text | `defaultValue` |
| `SmsField` | the text | `defaultValue` |
| `Counter` | the number | `defaultValue` |
| `Knob` | the number | `defaultValue` |
| `ToggleGrid` | one entry per cell that is on, each `row:column` key (`getAll`) | `defaultSelectedKeys` |

A disabled field submits nothing, as in HTML. `FileUpload` is not in the table:
it hands validated `File` objects to `onSelect` for the app to upload, and keeps
no native file input of its own. `AutoComplete` is a wrapper: put `name` on the
`SearchField` or `TextField` inside it. `Patchbay`, `Setting` and `ListBox`
are not value fields.

```tsx
'use client';
import { useActionState } from 'react';
import { TextField, Select, Checkbox } from '@eventuras/ratio-ui/forms';
import { saveProfile } from './actions'; // 'use server'; returns { values, errors }

export function ProfileForm() {
  const [state, action, pending] = useActionState(saveProfile, { values: {}, errors: {} });
  return (
    <form action={action}>
      <TextField name="email" label="Email" defaultValue={state.values.email} errorMessage={state.errors.email} />
      <Select name="role" aria-label="Role" defaultValue={state.values.role} options={roles} />
      <Checkbox id="news" name="news" defaultChecked={state.values.news === 'on'} />
      <button type="submit" disabled={pending}>Save</button>
    </form>
  );
}
```

The action reads `formData.get('email')` and friends, and returns the values it
got together with any errors. Because React resets the form after the action,
the `defaultValue`s are what keep the user's input on screen after a failed
submit, and each field shows its own error from `errorMessage`.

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

## SMS

`SmsField` is a textarea that counts as an SMS: characters, the number of
messages, and a warning past `maxSegments`. The counting is
`smsSegments` from `@eventuras/ratio-ui-core/sms`, so a server can check
the same text the same way. Translate the counter with `labels`:

```tsx
<SmsField
  name="message"
  label="Melding"
  maxSegments={3}
  labels={{
    count: ({ characters, segments }) => `${characters} tegn · ${segments} SMS`,
    segments: ({ segments }) => `${segments} SMS`,
    overLimit: (_info, max) => `Lengre enn ${max} SMS`,
  }}
/>
```

The counter describes the field, and a polite live region announces the
number of messages when it changes, not on every keystroke.
