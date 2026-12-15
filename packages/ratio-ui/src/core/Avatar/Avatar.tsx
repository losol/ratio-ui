// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

'use client';

import { useState, type ComponentProps, type FC } from 'react';
import { cn } from '../../utils/cn';

export type AvatarSize = 'sm' | 'md' | 'lg';

export interface AvatarProps
  extends Omit<ComponentProps<'span'>, 'children' | 'className' | 'aria-label'> {
  /**
   * User image URL. Rendered as an `<img>` over the initials. If the
   * image fails to load, the component hides the `<img>` and falls
   * back to the initials underneath — no broken-image indicator is
   * shown.
   */
  src?: string;
  /**
   * User's name. Used for the wrapper's accessible label and (when
   * `initials` is omitted) auto-derived initials — first letter of
   * the first and last word, lowercased; for a single-word name the
   * first two letters of that word.
   */
  name?: string;
  /**
   * Initials to display under the image. Defaults to the first letter
   * of the first and last word in `name` (or the first two letters
   * for a single-word name). Override when the auto-derivation isn't
   * quite right (e.g. "Leo van der Losen" → `ll` by default; pass
   * `'lv'` to keep "van" in there).
   */
  initials?: string;
  /**
   * Visual size — `sm` (30px), `md` (40px), `lg` (44px). Matches the
   * design reference's trigger / default / identity-header sizes.
   */
  size?: AvatarSize;
  /**
   * Override the wrapper's accessible label. Defaults to `name` when
   * provided. Use this when neither `name` nor visible content carries
   * a meaningful label.
   */
  'aria-label'?: string;
  /** @deprecated Use the native `aria-label`. Still honoured until the next major. */
  ariaLabel?: string;
  /**
   * Hide the avatar from assistive technology. Use it when the person's
   * name is shown next to the avatar, as in a byline or a list of people:
   * a labelled avatar there makes a screen reader say the name twice, and
   * the initials once more. `aria-label` is ignored when this is set.
   */
  decorative?: boolean;
  className?: string;
  /** @deprecated Use `data-testid`. Still honoured until the next major. */
  testId?: string;
}

const SIZE_CLASSES: Record<AvatarSize, string> = {
  sm: 'size-[30px] text-[13px]',
  md: 'size-10 text-sm',
  lg: 'size-11 text-lg',
};

function deriveInitials(name?: string): string {
  if (!name) return '';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return '';
  if (parts.length === 1) {
    return parts[0]!.slice(0, 2).toLowerCase();
  }
  return (parts[0]![0]! + parts[parts.length - 1]![0]!).toLowerCase();
}

/**
 * User avatar — circular badge with serif italic initials over a
 * primary-tinted radial gradient. Pass `src` to render a profile
 * image; on load failure the component falls back to the initials
 * underneath without showing a broken-image indicator.
 *
 * Pair with the `Menu.Trigger` (avatar pill in a navbar) and the
 * identity header inside a user-menu dropdown — three sizes cover the
 * common cases.
 *
 * @example
 * ```tsx
 * <Avatar name="Leo Losen" />                  // initials "ll"
 * <Avatar name="Ola" initials="o" size="sm" /> // override + small
 * <Avatar name="Ola" src="/avatar.jpg" size="lg" /> // image + lg
 * <Avatar name="Ola" decorative /> <span>Ola</span> // name shown beside it
 * ```
 */
export const Avatar: FC<AvatarProps> = ({
  src,
  name,
  initials,
  size = 'md',
  'aria-label': ariaLabelAttr,
  ariaLabel,
  decorative = false,
  className,
  testId,
  ...rest
}) => {
  const initialsText = initials ?? deriveInitials(name);
  const wrapperLabel = ariaLabelAttr ?? ariaLabel ?? name;
  // role="img" requires a name. When the avatar has no accessible
  // label and no visible text, leave the role off so axe doesn't flag
  // an unlabelled image role; the empty span is then ignored by AT.
  // A decorative avatar is hidden altogether, initials included.
  const a11yProps = decorative
    ? { 'aria-hidden': true as const }
    : wrapperLabel
      ? { role: 'img' as const, 'aria-label': wrapperLabel }
      : {};

  // Track the URL that failed instead of a boolean flag — comparing
  // against `src` lets a new URL re-show the image without an effect
  // resetting state on every src change.
  const [brokenSrc, setBrokenSrc] = useState<string | null>(null);
  const showImage = Boolean(src) && brokenSrc !== src;

  return (
    <span
      {...rest}
      className={cn(
        'relative inline-flex items-center justify-center rounded-pill overflow-hidden shrink-0',
        'text-(--text) font-serif italic font-medium tracking-tight',
        'bg-[radial-gradient(circle_at_30%_30%,color-mix(in_oklch,var(--primary)_25%,var(--surface)),color-mix(in_oklch,var(--primary)_12%,var(--surface)))]',
        'dark:bg-[radial-gradient(circle_at_30%_30%,color-mix(in_oklch,var(--primary)_10%,var(--surface)),color-mix(in_oklch,var(--primary)_4%,var(--surface)))]',
        SIZE_CLASSES[size],
        className,
      )}
      {...a11yProps}
      {...(testId === undefined ? {} : { 'data-testid': testId })}
    >
      {initialsText && <span aria-hidden={showImage}>{initialsText}</span>}
      {showImage && (
        <img
          src={src}
          alt=""
          // Read the failed URL off the element rather than closing
          // over the `src` prop — if the prop has already advanced to
          // a newer value when the error fires, we'd otherwise mark
          // the new (still-valid) URL as broken.
          onError={(e) => setBrokenSrc(e.currentTarget.getAttribute('src'))}
          className="absolute inset-0 size-full object-cover"
        />
      )}
    </span>
  );
};

Avatar.displayName = 'Avatar';
