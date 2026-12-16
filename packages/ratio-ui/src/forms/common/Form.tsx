// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import type { ComponentProps, FC, ReactNode } from 'react';
import { cn } from '../../utils/cn';

/**
 * Other HTML attributes (`id`, `data-*`, `aria-*`, `method`, event handlers)
 * reach the `<form>`.
 */
interface FormProps extends Omit<ComponentProps<'form'>, 'children' | 'className'> {
  children: ReactNode;
  /** Extra classes, merged on top of the defaults. */
  className?: string;
  /** Drop the default classes and style from scratch with `className`. */
  unstyled?: boolean;
  /** @deprecated Use `data-testid`. Still honoured until the next major. */
  testId?: string;
}

const defaultFormClassName = 'pt-6 pb-8 mb-4';

export const Form: FC<FormProps> = ({ children, className, unstyled, testId, ...rest }) => {
  return (
    <form
      {...rest}
      className={cn(!unstyled && defaultFormClassName, className)}
      // `testId` only when given, so a `data-testid` in `rest` is not overwritten.
      {...(testId === undefined ? {} : { 'data-testid': testId })}
    >
      {children}
    </form>
  );
};
