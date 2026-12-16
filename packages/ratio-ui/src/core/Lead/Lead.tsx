// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import type React from 'react';
import type { SpacingProps } from '../../tokens/spacing';
import { buildSpacingClasses } from '../../tokens/spacing';
import { cn } from '../../utils/cn';

interface LeadBaseProps
  extends SpacingProps,
    Omit<React.HTMLAttributes<HTMLElement>, 'children' | 'className'> {
  as?: 'p' | 'div';
  className?: string;
  /** @deprecated Use `data-testid`. Still honoured until the next major. */
  testId?: string;
}

export type LeadProps = LeadBaseProps &
  ({ children: React.ReactNode; text?: never } | { text: string | null; children?: never });

/**
 * Lead component for displaying introduction or lead text
 *
 * Typically used as the first paragraph after a heading to introduce the content.
 * Renders with larger text size and medium font weight.
 *
 * @example
 * ```tsx
 * <Lead>This is an introduction to the article...</Lead>
 * ```
 */
export const Lead: React.FC<LeadProps> = ({
  children,
  text,
  as: Component = 'p',
  className = '',
  padding,
  paddingX,
  paddingY,
  paddingTop,
  paddingBottom,
  margin,
  marginX,
  marginY,
  marginTop,
  marginBottom,
  gap,
  testId,
  ...rest
}: LeadProps) => {
  const renderable = text ?? children;
  if (renderable == null) return null;

  const spacingCls = buildSpacingClasses({
    padding,
    paddingX,
    paddingY,
    paddingTop,
    paddingBottom,
    margin,
    marginX,
    marginY,
    marginTop,
    marginBottom,
    gap,
  });

  const leadClasses = cn('text-lg font-medium leading-relaxed', spacingCls, className);

  return (
    <Component
      {...rest}
      className={leadClasses}
      {...(testId === undefined ? {} : { 'data-testid': testId })}
    >
      {renderable}
    </Component>
  );
};
