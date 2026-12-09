// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

// No 'use client' here, on purpose. `Link`, `Announcement` and other server
// components read these class maps. Exported from the client `Button.tsx`, a
// server component would get a client reference instead of the object, and
// `buttonStyles.primary` would read `undefined`: the classes vanish without an
// error. `check-server-graph.mjs` fails the build if that comes back.

// Classes shared by every button variant. Includes the `.ratio-button`
// theming hook so all consumers of `buttonStyles` (Button, Link,
// SplitButton, …) get token-driven chrome — shadow + press feedback live
// in --button-* tokens (see Button.css), so there's no active:scale
// utility here that would compete with them.
const ANIMATION_CLASSES = ['ratio-button', 'transition-all', 'duration-200', 'ease-in-out'].join(
  ' ',
);

export const buttonStyles = {
  primary: `border border-transparent font-medium bg-(--primary) hover:opacity-90 text-(--text-on-primary) rounded-[var(--button-radius,9999px)] ${ANIMATION_CLASSES}`,
  // `secondary` fills with `--card`. A `.surface-dark` scope overrides
  // `--card` together with `--text`, so the label follows `--text` and the
  // pair stays readable both inside and outside the scope.
  secondary:
    `border border-border-1 font-medium text-(--text) bg-card hover:bg-card-hover hover:border-border-2 ` +
    `rounded-[var(--button-radius,9999px)] ${ANIMATION_CLASSES}`,
  // `light` fills with the fixed `primary-100` step, which no surface scope
  // overrides. Its label therefore follows the theme (`--text-dark`, or
  // `--text-light` in dark mode) and ignores a `.surface-dark` override of
  // `--text`, so it doesn't vanish on a dark surface.
  light:
    `font-medium bg-primary-100 text-(--text-dark) dark:text-(--text-light) hover:bg-primary-200 dark:bg-primary-800 dark:hover:bg-primary-700 ` +
    `rounded-[var(--button-radius,9999px)] ${ANIMATION_CLASSES}`,
  text: `font-medium bg-transparent hover:bg-primary-200/20 rounded-[var(--button-radius,9999px)] ${ANIMATION_CLASSES}`,
  outline:
    `border border-border-2 font-medium hover:border-(--primary) hover:bg-card-hover ` +
    `rounded-[var(--button-radius,9999px)] ${ANIMATION_CLASSES}`,
  // Hover darkens the fill rather than fading it: an opacity fade lets the
  // page through and takes the label below 4.5:1.
  danger:
    `border border-transparent font-medium bg-error hover:bg-[color-mix(in_oklch,var(--error-solid)_88%,black)] ` +
    `text-error-on rounded-[var(--button-radius,9999px)] ${ANIMATION_CLASSES}`,
};

export const buttonSizes = {
  sm: 'px-3 py-1 text-xs',
  md: 'px-4 py-2 text-sm',
  lg: 'px-6 py-3 text-base',
};
