// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

// No 'use client' and no React Aria import here, on purpose: `RadioGroup` and
// `Setting` render from server components and need only this string. Taking it
// from `Label.tsx` pulled React Aria (and its `client-only` guard) into their
// server graph.

/**
 * Shared field-label classes, driven by the `--label-*` tokens in
 * tokens/form.css. Exported for form components that need a label-styled
 * element other than `<Label>` (e.g. a group caption).
 */
export const labelClassName =
  'block mb-(--label-gap) cursor-default ' +
  'text-(length:--label-font-size) leading-(--label-line-height) ' +
  'font-(--label-font-weight) text-(--label-color)';
