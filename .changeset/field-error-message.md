---
'@eventuras/ratio-ui': minor
---

`TextField`, `PhoneInput`, `Select` and `Checkbox` take `errorMessage` and `isInvalid`, as `NumberField` already does, so you report errors the same way on every field: `errorMessage={state.errors?.email}` with React 19's `useActionState`, or `errorMessage={formState.errors.email?.message}` with react-hook-form. A message implies `isInvalid`; `isInvalid` alone marks the field invalid without text. `Checkbox` and `TextField` still render on the server.

The `errors` map on `TextField` and `PhoneInput` is deprecated and still works until 3.0; `errorMessage` wins when both are passed.
