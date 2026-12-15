// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import type React from 'react';
import type { SpacingProps } from '../../tokens/spacing';
import { buildSpacingClasses, extractSpacingProps } from '../../tokens/spacing';
import { cn } from '../../utils/cn';

export interface StoryHeaderProps
  extends SpacingProps,
    Omit<React.ComponentPropsWithoutRef<'header'>, keyof SpacingProps> {
  /** @deprecated Use `data-testid`. Still honoured until the next major. */
  testId?: string;
}

export function StoryHeader(props: Readonly<StoryHeaderProps>) {
  const [spacing, { className, children, testId, ...rest }] = extractSpacingProps(props);
  const { paddingY = 'xs', marginBottom = 'sm', gap = 'sm', ...otherSpacing } = spacing;

  return (
    <header
      className={cn(
        'story-header',
        buildSpacingClasses({ ...otherSpacing, paddingY, marginBottom, gap }),
        className,
      )}
      {...rest}
      // `testId` only when given, so a `data-testid` in `rest` is not overwritten.
      {...(testId === undefined ? {} : { 'data-testid': testId })}
    >
      {children}
    </header>
  );
}
