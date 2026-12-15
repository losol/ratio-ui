// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import type React from 'react';
import type { SpacingProps } from '../../tokens/spacing';
import { buildSpacingClasses, extractSpacingProps } from '../../tokens/spacing';
import { cn } from '../../utils/cn';

export interface StoryBodyProps
  extends SpacingProps,
    Omit<React.ComponentPropsWithoutRef<'section'>, keyof SpacingProps> {
  /** @deprecated Use `data-testid`. Still honoured until the next major. */
  testId?: string;
}

export function StoryBody(props: Readonly<StoryBodyProps>) {
  const [spacing, { className, children, testId, ...rest }] = extractSpacingProps(props);
  const { gap = 'sm', ...otherSpacing } = spacing;

  return (
    <section
      className={cn('story-body', buildSpacingClasses({ ...otherSpacing, gap }), className)}
      {...rest}
      // `testId` only when given, so a `data-testid` in `rest` is not overwritten.
      {...(testId === undefined ? {} : { 'data-testid': testId })}
    >
      {children}
    </section>
  );
}
