// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

'use client';

import { useEffect } from 'react';

export interface ErrorSummaryBehaviourProps {
  /** `id` of the summary element. */
  targetId: string;
  /** Move focus to the summary when it mounts. */
  autoFocus: boolean;
}

const FOCUSABLE = 'input:not([type=hidden]), select, textarea, button, [tabindex]';

/**
 * Brings the field into view with its label, then focuses it. The label, or
 * the legend of a group, goes to the top of the view, so the user sees what
 * the field is before typing in it. Without this, a plain `#id` link scrolls
 * the input itself to the top, hiding its label, and does not focus it.
 */
function focusField(field: HTMLElement) {
  const label =
    ('labels' in field && (field as HTMLInputElement).labels?.[0]) ||
    field.closest('fieldset')?.querySelector('legend') ||
    field;
  label.scrollIntoView?.();
  field.focus({ preventScroll: true });
  // A group (`RadioGroup`, `Fieldset`) is linked by its container's id:
  // focus its first control instead.
  if (document.activeElement !== field) {
    field.querySelector<HTMLElement>(FOCUSABLE)?.focus({ preventScroll: true });
  }
}

/**
 * The one client part of `ErrorSummary`: it focuses the summary when it
 * appears, and makes each link focus its field. It renders nothing, so the
 * summary itself stays a server component, and its links still jump to the
 * field when this has not loaded.
 */
export function ErrorSummaryBehaviour({
  targetId,
  autoFocus,
}: Readonly<ErrorSummaryBehaviourProps>) {
  // Mount only: a summary that stays up while the user fixes fields must not
  // pull focus back on every render. Give the summary a new `key` per submit
  // to focus it again.
  // biome-ignore lint/correctness/useExhaustiveDependencies: focus once, on mount
  useEffect(() => {
    if (autoFocus) document.getElementById(targetId)?.focus();
  }, []);

  useEffect(() => {
    const root = document.getElementById(targetId);
    if (!root) return;
    const onClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      const link = (event.target as Element | null)?.closest('a[href^="#"]');
      if (!link || !root.contains(link)) return;
      const id = decodeURIComponent(link.getAttribute('href')?.slice(1) ?? '');
      const field = id ? document.getElementById(id) : null;
      if (!field) return;
      event.preventDefault();
      focusField(field);
    };
    root.addEventListener('click', onClick);
    return () => root.removeEventListener('click', onClick);
  }, [targetId]);

  return null;
}
