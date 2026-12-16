// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import type React from 'react';
import type { SpacingProps } from '../../tokens/spacing';
import { buildSpacingClasses, extractSpacingProps } from '../../tokens/spacing';
import { cn } from '../../utils/cn';

export interface StoryProps
  extends SpacingProps,
    Omit<React.ComponentPropsWithoutRef<'div'>, keyof SpacingProps> {
  as?: 'div' | 'article' | 'section';
  /** @deprecated Use `data-testid`. Still honoured until the next major. */
  testId?: string;
}

export function Story(props: Readonly<StoryProps>) {
  const [spacingProps, { as: Component = 'div', className, children, testId, ...rest }] =
    extractSpacingProps(props);

  return (
    <Component
      className={cn('story', buildSpacingClasses(spacingProps), className)}
      {...rest}
      // `testId` only when given, so a `data-testid` in `rest` is not overwritten.
      {...(testId === undefined ? {} : { 'data-testid': testId })}
    >
      {children}
    </Component>
  );
}
