// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

// core/Link.tsx
import React from 'react';
import type { SpacingProps } from '../../tokens/spacing';
import { buildSpacingClasses } from '../../tokens/spacing';
import { cn } from '../../utils/cn';
import { buttonSizes, buttonStyles } from '../Button/buttonStyles';
import './Link.css';

export interface LinkProps extends SpacingProps {
  href: string;
  children?: React.ReactNode;
  className?: string;
  variant?:
    | 'button-primary'
    | 'button-secondary'
    | 'button-light'
    | 'button-outline'
    | 'button-text';
  /** Size of a `button-*` link, matching `Button`'s sizes. @default 'md' */
  size?: keyof typeof buttonSizes;
  block?: boolean;
  linkOverlay?: boolean;
  component?: React.ElementType; // e.g. next/link
  componentProps?: Record<string, unknown>;
  testId?: string;
}

export const Link = React.forwardRef<HTMLElement, LinkProps>(
  (
    {
      component: Component = 'a',
      componentProps,
      href,
      children,
      className = '',
      block = false,
      variant,
      size = 'md',
      linkOverlay = false,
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
    },
    ref,
  ) => {
    const spacingClasses = buildSpacingClasses({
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

    // Default link styling (when no variant or custom className is set)
    const defaultLinkClasses =
      !variant && !className
        ? 'text-(--primary) hover:opacity-80 underline decoration-current/30 hover:decoration-current underline-offset-2 transition-colors'
        : '';

    // Transparent variants (`button-outline`, `button-text`) inherit text
    // color from `--text` so they react to `surface-dark` / `surface-light`
    // on a parent. Filled variants keep the text color shipped by their
    // entry in `buttonStyles`.
    const isTransparentVariant = variant === 'button-outline' || variant === 'button-text';
    const textColor = isTransparentVariant ? 'text-(--text)' : '';

    const isButtonVariant = variant?.startsWith('button-') ?? false;
    // A button link keeps its flex layout when it fills the row, like
    // `Button block`; plain `block` would drop the icon/label alignment.
    const blockClass = block ? (isButtonVariant ? 'flex w-full' : 'block') : '';
    let variantClasses = '';
    if (variant && isButtonVariant) {
      const key = variant.replace('button-', '') as keyof typeof buttonStyles;
      // Same size classes as `Button` (padding and font size), so a button
      // link lines up with a button next to it.
      if (buttonStyles[key])
        variantClasses = cn(
          buttonSizes[size],
          'inline-flex items-center justify-center gap-2 whitespace-nowrap',
          buttonStyles[key],
        );
    }

    const classes = cn(
      spacingClasses,
      defaultLinkClasses,
      variantClasses,
      textColor,
      blockClass,
      linkOverlay && 'link-overlay',
      className,
    );

    // For Next.js Link, we need to pass data-testid via componentProps
    const finalComponentProps = testId
      ? { ...componentProps, 'data-testid': testId }
      : componentProps;

    return (
      <Component href={href} className={classes} ref={ref} {...finalComponentProps} {...rest}>
        {children}
      </Component>
    );
  },
);

Link.displayName = 'Link';
