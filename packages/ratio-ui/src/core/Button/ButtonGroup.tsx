// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import type React from 'react';
import type { SpacingProps } from '../../tokens/spacing';
import { buildSpacingClasses, extractSpacingProps } from '../../tokens/spacing';
import { cn } from '../../utils/cn';

export interface ButtonGroupProps
  extends SpacingProps,
    Omit<React.ComponentPropsWithoutRef<'div'>, keyof SpacingProps> {
  /**
   * Whether buttons should wrap to multiple lines when space is limited
   * @default false
   */
  wrap?: boolean;
  /** @deprecated Use `data-testid`. Still honoured until the next major. */
  testId?: string;
}

export const ButtonGroup: React.FC<ButtonGroupProps> = (props) => {
  const [spacing, { wrap = false, className, children, testId, ...rest }] =
    extractSpacingProps(props);
  const { gap = 'xs', ...otherSpacing } = spacing;

  return (
    <div
      className={cn(
        wrap ? 'flex flex-wrap' : 'inline-flex',
        buildSpacingClasses({ ...otherSpacing, gap }),
        className,
      )}
      role="group"
      {...(testId === undefined ? {} : { 'data-testid': testId })}
      {...rest}
    >
      {children}
    </div>
  );
};
