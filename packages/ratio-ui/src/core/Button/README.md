# Button

The design system's action button, built on React Aria's `Button`. A press
works the same with mouse, touch, keyboard and screen readers, and focus
rings show only for keyboard users. Shape, shadow and press feedback come from
the `--button-*` tokens through `.ratio-button`, so themes restyle every
button at once.

```tsx
import { Button } from '@eventuras/ratio-ui/core/Button';

<Button variant="primary" onPress={save}>Save</Button>
<Button variant="outline" isDisabled={!dirty} onPress={reset}>Reset</Button>
<Button type="submit" loading={submitting}>Send</Button>
```

## Props

| Prop | Use |
| --- | --- |
| `onPress` | Press handler. It gets a React Aria `PressEvent`, not a mouse event. |
| `isDisabled` | Not pressable and not focusable. |
| `loading` | Shows a spinner and blocks presses. |
| `variant` | `primary` (default), `secondary`, `outline`, `light` or `text`. |
| `size` | `sm`, `md` (default) or `lg`. |
| `icon` | A node before the label. An icon-only button needs `aria-label`. |
| `block` | Stretch to the full width. |
| `aria-label` | Accessible name, when the visible label isn't one. |
| `className`, `testId` | Extra classes; rendered as `data-testid`. |

Native button attributes (`type`, `form`, `name`, `value`) pass through.

## Trigger pills

`Button.Avatar` and `Button.Label` build an avatar-and-name pill, such as a
user menu trigger. The avatar sits flush at the start and follows the button's
size; the label truncates instead of widening the pill:

```tsx
<Button variant="outline">
  <Button.Avatar name={user.name} src={user.image} />
  <Button.Label maxWidth="20ch">{user.name}</Button.Label>
</Button>
```

## Deprecated

`onClick`, `disabled` and `ariaLabel` still work in 2.x and are removed in
3.0. Use `onPress`, `isDisabled` and `aria-label`; see
[upgrading to 3.0](../../../docs/upgrading-to-3.md#3-button-onpress-and-isdisabled).
