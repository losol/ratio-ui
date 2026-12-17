---
'@eventuras/ratio-ui': minor
---

Every form field now submits its value with a plain `<form>`, so `<form action={fn}>`, `useActionState` and server actions work without a form library. Give a field a `name` and start it from `defaultValue`; the new "Native form submission" section of the forms README lists what each field submits.

- `Counter`, `Knob` and `ToggleGrid` take `name`. `Counter` and `Knob` submit their number; `ToggleGrid` submits one entry per cell that is on, each the `row:column` key (`formData.getAll(name)`).
- `PhoneInput` takes `defaultValue`, the full international number to start from. **`PhoneInput` now submits a different value than before:** under `name` the form gets the full international number (`+4712345678`), where it used to get only the national digits (`12345678`) from the visible input. The visible input no longer has a `name` (its `id` and label are unchanged), so if your server action pasted the country code on itself, read `name` as the whole number instead.
- `SearchField`'s `defaultValue` was ignored, so an uncontrolled field started empty. It now starts from it.
