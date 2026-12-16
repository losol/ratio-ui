// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import type { SpacingProps } from '../../tokens/spacing';
import { buildSpacingClasses, extractSpacingProps } from '../../tokens/spacing';
import { cn } from '../../utils/cn';

export type HeadingSize = 'sm' | 'md' | 'lg';

// Compact editorial scale: serif at medium weight, tight tracking, margins
// zeroed so the surrounding layout owns spacing (unlike the prose scale in
// ratio-ui.css, where headings carry their own margins).
const sizeClasses: Record<HeadingSize, string> = {
  sm: 'text-xl',
  md: 'text-2xl',
  lg: 'text-4xl',
};

export interface HeadingProps extends SpacingProps, React.HTMLAttributes<HTMLHeadingElement> {
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  /**
   * Visual scale, decoupled from the semantic level. Unset (default) keeps
   * the document prose scale from `ratio-ui.css` (h1 6xl … h3 2xl). Set it in
   * composed UI — cards, panels, detail-page shells — for a compact serif
   * heading with no margins: `sm` xl, `md` 2xl, `lg` 4xl.
   */
  size?: HeadingSize;
  children: React.ReactNode;
  className?: string;
  /** @deprecated Use `data-testid`. Still honoured until the next major. */
  testId?: string;
}

/**
 * Semantic heading component.
 *
 * Text color follows `--text` from the design tokens, which is theme-aware
 * by default. To force a tone for content rendered on a colored container,
 * wrap with `<div className="surface-dark">` (or `surface-light`) — see
 * `Surface tone overrides` in `components.css`.
 */
const HeadingRoot = ({
  as: HeadingComponent = 'h1',
  size,
  children,
  className,
  testId,
  ...rest
}: HeadingProps) => {
  // Split the spacing props (which become utility classes) from standard
  // DOM/aria attributes, which forward to the element — so `id` (anchor
  // targets), `style`, `aria-*` and event handlers reach the heading without
  // leaking `padding`/`gap` onto the DOM.
  const [spacing, domProps] = extractSpacingProps(rest);
  return (
    <HeadingComponent
      {...(testId === undefined ? {} : { 'data-testid': testId })}
      {...domProps}
      className={cn(
        'text-(--text)',
        size && 'font-serif font-medium tracking-tight leading-tight m-0',
        size && sizeClasses[size],
        buildSpacingClasses(spacing),
        className,
      )}
    >
      {children}
    </HeadingComponent>
  );
};

export interface HeadingGroupProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Renders an `<hgroup>` — semantic HTML for a heading paired with an
 * eyebrow, kicker, or tagline. Use this when stacking `Heading.Eyebrow`
 * + `Heading` (or any title + subtitle pair) so the markup conveys the
 * pair as a unit. Assistive-technology presentation of `<hgroup>` varies
 * across browsers and screen readers, so treat the benefit as semantic
 * grouping rather than a guaranteed single-announcement.
 *
 * @example
 * ```tsx
 * <Heading.Group>
 *   <Heading.Eyebrow>The library</Heading.Eyebrow>
 *   <Heading as="h2">What's inside</Heading>
 * </Heading.Group>
 * ```
 */
const HeadingGroup = ({ children, className }: HeadingGroupProps) => (
  <hgroup className={className}>{children}</hgroup>
);

export interface HeadingEyebrowProps {
  children: React.ReactNode;
  className?: string;
  /**
   * `primary` (default) uses Linseed primary — the quieter kicker for
   * subordinate sections. `accent` uses Ochre accent — louder, reserved
   * for the page's top heading (heroes, landing).
   */
  tone?: 'primary' | 'accent';
}

const eyebrowToneClasses: Record<NonNullable<HeadingEyebrowProps['tone']>, string> = {
  primary: 'text-(--primary)',
  accent: 'text-(--accent-text)',
};

/**
 * Small kicker line for above a heading, in capitals. Its face, size, weight
 * and tracking come from the `--eyebrow-*` tokens (tokens/eyebrow.css): mono
 * and widely tracked in the standard theme, a theme's own small print
 * elsewhere. Pair with `Heading` inside `Heading.Group` so screen readers
 * announce it as the heading's subtitle.
 */
const HeadingEyebrow = ({ children, className, tone = 'primary' }: HeadingEyebrowProps) => (
  <p
    className={cn(
      'font-(family-name:--eyebrow-font-family) text-(length:--eyebrow-font-size) uppercase',
      'tracking-(--eyebrow-letter-spacing) font-(--eyebrow-font-weight) mb-2',
      eyebrowToneClasses[tone],
      className,
    )}
  >
    {children}
  </p>
);

export const Heading = Object.assign(HeadingRoot, {
  Group: HeadingGroup,
  Eyebrow: HeadingEyebrow,
});
