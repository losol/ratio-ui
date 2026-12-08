// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import type React from 'react';
import type { Space } from '../../tokens/spacing';

export interface StackProps {
  /**
   * Direction of the stack
   * @default 'vertical'
   */
  direction?: 'vertical' | 'horizontal';
  /**
   * Spacing between items
   * @default 'md'
   */
  gap?: Space;
  /**
   * Alignment of items along the cross axis. `baseline` is the right choice
   * when a horizontal stack pairs text at different sizes (a title and its
   * caption) — their baselines line up instead of their boxes.
   */
  align?: 'start' | 'center' | 'end' | 'stretch' | 'baseline';
  /**
   * Justify content along the main axis
   */
  justify?: 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';
  /**
   * Whether items should wrap
   * @default false
   */
  wrap?: boolean;
  /**
   * Show dividers between items
   * @default false
   */
  dividers?: boolean;
  /**
   * Draw a nesting rail — a `--border-1` hairline down the left edge with a
   * matching inset — marking the children as one level deeper in a hierarchy
   * (outlines, threads, tree levels). Vertical stacks only; ignored when
   * `direction="horizontal"`.
   * @default false
   */
  rail?: boolean;
  /**
   * Custom className
   */
  className?: string;
  /**
   * HTML element to render
   * @default 'div'
   */
  as?: 'div' | 'section' | 'article' | 'aside' | 'nav' | 'ul' | 'ol';
  /**
   * Child elements
   */
  children: React.ReactNode;
}

const gapClasses: Record<Space, string> = {
  none: 'gap-0',
  xs: 'gap-xs',
  sm: 'gap-sm',
  md: 'gap-md',
  lg: 'gap-lg',
  xl: 'gap-xl',
};

const alignClasses = {
  start: 'items-start',
  center: 'items-center',
  end: 'items-end',
  stretch: 'items-stretch',
  baseline: 'items-baseline',
};

const justifyClasses = {
  start: 'justify-start',
  center: 'justify-center',
  end: 'justify-end',
  between: 'justify-between',
  around: 'justify-around',
  evenly: 'justify-evenly',
};

/**
 * Stack - A flexible container for arranging items in a row or column with consistent spacing
 *
 * @example
 * ```tsx
 * // Vertical stack with medium gap
 * <Stack gap="md">
 *   <div>Item 1</div>
 *   <div>Item 2</div>
 *   <div>Item 3</div>
 * </Stack>
 *
 * // Horizontal stack with dividers
 * <Stack direction="horizontal" gap="lg" dividers>
 *   <span>Section 1</span>
 *   <span>Section 2</span>
 *   <span>Section 3</span>
 * </Stack>
 *
 * // Centered items
 * <Stack align="center" justify="center">
 *   <button>Action 1</button>
 *   <button>Action 2</button>
 * </Stack>
 * ```
 */
export const Stack: React.FC<StackProps> = ({
  direction = 'vertical',
  gap = 'md',
  align,
  justify,
  wrap = false,
  dividers = false,
  rail = false,
  className = '',
  as: Component = 'div',
  children,
}) => {
  const flexDirection = direction === 'vertical' ? 'flex-col' : 'flex-row';
  const gapClass = gapClasses[gap];
  const alignClass = align ? alignClasses[align] : '';
  const justifyClass = justify ? justifyClasses[justify] : '';
  const wrapClass = wrap ? 'flex-wrap' : '';
  const railClass = rail && direction === 'vertical' ? 'border-l border-border-1 pl-5' : '';
  let dividerClass = '';
  if (dividers) {
    dividerClass = direction === 'vertical'
      ? 'divide-y divide-border-1'
      : 'divide-x divide-border-1';
  }

  const classes = [
    'flex',
    flexDirection,
    gapClass,
    alignClass,
    justifyClass,
    wrapClass,
    dividerClass,
    railClass,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return <Component className={classes}>{children}</Component>;
};
