// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import React, { type ReactNode } from 'react';
import type { SpacingProps } from '../../tokens/spacing';
import type { Color } from '../../tokens/colors';
import { surfaceBgClasses } from '../../tokens/colors';
import { buildSpacingClasses, extractSpacingProps } from '../../tokens/spacing';
import { Heading } from '../../core/Heading';
import { ArrowUpRight } from '../../icons';
import { cn } from '../../utils/cn';

/** The fill of a `Section`; see `SectionProps.surface`. */
export type SectionSurface = 'dark';

export interface SectionProps
  extends SpacingProps,
    Omit<React.ComponentPropsWithoutRef<'section'>, keyof SpacingProps | 'color'> {
  color?: Color;
  /**
   * The section's fill. `dark`: a deep `--color-primary-950` block in a
   * `surface-dark` scope, so descendants (Heading, Button, Link, muted text,
   * borders) take the dark theme's values. A background of your own
   * (`color`, or a `bg-*` class in `className`) replaces the fill and keeps the dark scope.
   */
  surface?: SectionSurface;
  /**
   * Marks the section as a dark scope, with no fill of its own.
   * @deprecated Use `surface="dark"`, which adds a dark fill that your own
   * background replaces; for the scope alone, `className="surface-dark"`.
   * Still honoured until the next major.
   */
  dark?: boolean;
  /** @deprecated Use `data-testid`. Still honoured until the next major. */
  testId?: string;
}

export interface SectionHeaderProps {
  children?: ReactNode;
  className?: string;
}

export interface SectionEyebrowProps {
  children?: ReactNode;
  className?: string;
}

export interface SectionTitleProps {
  children?: ReactNode;
  className?: string;
  as?: 'h1' | 'h2' | 'h3';
  /**
   * Set the title very large and light in the primary colour, the way
   * `Hero.Title display` and `Footer.Brand display` do: one word that names
   * the section, e.g. `<Section.Title display><em>Notes</em></Section.Title>`.
   */
  display?: boolean;
}

export interface SectionLinkProps extends React.ComponentPropsWithoutRef<'a'> {
  children?: ReactNode;
  className?: string;
  /**
   * Override the rendered element. Defaults to a plain `<a>`. Pass a
   * Next.js / TanStack / framework-specific Link component when the
   * destination is an internal route so you keep client-side navigation
   * and prefetching. Receives the same `href`, `className`, and any
   * other anchor props passed to `Section.Link`.
   */
  as?: React.ElementType;
}

const SectionRoot: React.FC<SectionProps> = (props) => {
  const [spacing, { color, surface, dark, className, children, testId, ...rest }] =
    extractSpacingProps(props);

  return (
    <section
      className={cn(
        buildSpacingClasses(spacing),
        // The fill first, so `color` and the caller's background replace it.
        surface === 'dark' && 'bg-primary-950',
        color && surfaceBgClasses[color],
        (surface === 'dark' || dark) && 'surface-dark',
        className,
      )}
      {...rest}
      // `testId` only when given, so a `data-testid` in `rest` is not overwritten.
      {...(testId === undefined ? {} : { 'data-testid': testId })}
    >
      {children}
    </section>
  );
};

/**
 * Header row for a section — eyebrow + title on the left, optional
 * `Section.Link`(s) on the right. The component picks up `Section.Link`
 * children automatically and groups them on the right via
 * `justify-between`; `Section.Eyebrow` + `Section.Title` are wrapped in
 * `Heading.Group` (renders `<hgroup>`) for semantic grouping; any other
 * "free markup" children render below the heading group as siblings in
 * the left column. Drop the link to get a left-aligned single-column
 * header.
 *
 * `Section.Link`, `Section.Eyebrow`, and `Section.Title` must be direct
 * children — items nested inside fragments or other wrappers are treated
 * as free markup.
 *
 * @example
 * ```tsx
 * <Section.Header>
 *   <Section.Eyebrow>Aktuelle samlinger</Section.Eyebrow>
 *   <Section.Title>Det skjer i <em>Nordland</em></Section.Title>
 *   <Section.Link href="#">Se alle</Section.Link>
 * </Section.Header>
 * ```
 */
const SectionHeader: React.FC<SectionHeaderProps> = ({ children, className }) => {
  const childArray = React.Children.toArray(children);
  const isLink = (child: React.ReactNode): boolean =>
    React.isValidElement(child) && child.type === SectionLink;
  const isHeadingPair = (child: React.ReactNode): boolean =>
    React.isValidElement(child) && (child.type === SectionEyebrow || child.type === SectionTitle);

  const links = childArray.filter(isLink);
  const headingPair = childArray.filter(isHeadingPair);
  const freeMarkup = childArray.filter((child) => !isLink(child) && !isHeadingPair(child));

  return (
    <div className={cn('flex justify-between items-baseline gap-6 flex-wrap mb-9', className)}>
      <div className="flex flex-col">
        {headingPair.length > 0 && <Heading.Group>{headingPair}</Heading.Group>}
        {freeMarkup}
      </div>
      {links.length > 0 && <div className="flex items-baseline gap-4">{links}</div>}
    </div>
  );
};

/**
 * Small mono-font kicker line above the section title. Uses Linseed
 * primary by default — quieter than a hero eyebrow (which is Ochre)
 * so sections stay subordinate to the page's primary heading.
 *
 * Delegates to `Heading.Eyebrow` with `tone="primary"`.
 */
const SectionEyebrow: React.FC<SectionEyebrowProps> = ({ children, className }) => (
  <Heading.Eyebrow tone="primary" className={className}>
    {children}
  </Heading.Eyebrow>
);

/**
 * Section heading — serif, ~36px, with subtle italic accents for emphasis
 * via `<em>` children. Renders as `<h2>` by default since the page's
 * primary heading is usually in a Hero. Override via `as`.
 *
 * Delegates to `Heading` with section-tier serif styling.
 */
const SectionTitle: React.FC<SectionTitleProps> = ({ children, className, as = 'h2', display }) => (
  <Heading
    as={as}
    className={cn(
      'font-serif m-0',
      display
        ? 'font-light text-[clamp(4rem,12vw,11.25rem)] leading-[0.82] tracking-[-0.05em] text-(--primary)'
        : 'font-medium text-3xl md:text-4xl leading-[1.1] tracking-tight',
      className,
    )}
  >
    {children}
  </Heading>
);

/**
 * Right-side CTA link for `Section.Header`. Renders the label followed
 * by an up-right arrow that nudges on hover. Pass any anchor props
 * (`href`, `target`, etc.).
 */
const SectionLink: React.FC<SectionLinkProps> = ({
  as: Component = 'a',
  children,
  className,
  ...rest
}) => (
  <Component
    className={cn(
      'group inline-flex items-center gap-1.5 text-sm font-medium text-(--primary) no-underline border-b border-transparent hover:border-(--primary) pb-0.5 transition-colors',
      className,
    )}
    {...rest}
  >
    {children}
    <ArrowUpRight
      aria-hidden="true"
      focusable={false}
      className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
    />
  </Component>
);

SectionRoot.displayName = 'Section';

export const Section = Object.assign(SectionRoot, {
  Header: SectionHeader,
  Eyebrow: SectionEyebrow,
  Title: SectionTitle,
  Link: SectionLink,
});
