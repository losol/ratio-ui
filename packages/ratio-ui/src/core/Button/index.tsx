// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

// Directive-free on purpose — see the note in `core/Navbar/index.tsx`.

import { Children, forwardRef, isValidElement } from 'react';

import {
  ButtonAvatar,
  ButtonLabel,
  ButtonRoot,
  type ButtonParts,
  type ButtonProps,
} from './Button';

/**
 * Server-safe carrier for the compound statics. `forwardRef` rather than a
 * plain function because `Button` forwards a ref to its `<button>`, and under
 * React 18 a plain function component would drop it. The result is a local
 * object this module owns, so assigning statics to it never touches a client
 * reference.
 */
const ButtonShell = forwardRef<HTMLButtonElement, ButtonProps>(function Button(props, ref) {
  // Find the parts here, not in the root: children a server component passes
  // to a client component arrive there as lazy elements, whose `type` is not
  // `ButtonAvatar`. Here both sides hold the same reference.
  const childArray = Children.toArray(props.children);
  const parts: ButtonParts = {
    hasParts: childArray.some(
      (c) => isValidElement(c) && (c.type === ButtonAvatar || c.type === ButtonLabel),
    ),
    hasAvatar: childArray.some((c) => isValidElement(c) && c.type === ButtonAvatar),
  };
  return <ButtonRoot {...props} parts={parts} ref={ref} />;
});
ButtonShell.displayName = 'Button';

/**
 * Button — `Button.Avatar` and `Button.Label` compose the trigger-pill layout.
 *
 * Both parts stay client components alongside the root. The shell above finds
 * them among the children by identity (`c.type === ButtonAvatar`), not the
 * client root, which would see a server caller's children as lazy elements.
 */
export const Button = Object.assign(ButtonShell, {
  Avatar: ButtonAvatar,
  Label: ButtonLabel,
});

export { buttonStyles } from './buttonStyles';
export { ButtonGroup } from './ButtonGroup';

export type { ButtonProps, ButtonAvatarProps, ButtonLabelProps } from './Button';
export type { ButtonGroupProps } from './ButtonGroup';

/**
 * Same components as `Button.Avatar` / `Button.Label`, for consumers who
 * prefer plain imports over dotted access.
 */
export { ButtonAvatar, ButtonLabel } from './Button';
