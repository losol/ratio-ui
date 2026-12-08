// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

'use client';

// The full-screen `PageOverlay` as a modal dialog. It covers the page, so it
// takes focus when it opens, keeps it while it is open and gives it back when
// it closes. Moving focus in is what makes a screen reader announce it: a live
// region that mounts together with its content is often not read at all.

import { type ReactNode, useEffect, useRef } from 'react';
import { cn } from '../../utils/cn';

/** Open modal overlays, oldest first. Only the newest one holds focus. */
const openOverlays: HTMLElement[] = [];

const TABBABLE =
  'a[href], area[href], button, input, select, textarea, iframe, summary, [contenteditable], [tabindex]';

/** The elements inside `root` that Tab reaches, in document order. */
function tabbables(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(TABBABLE)).filter(
    (el) =>
      el.tabIndex >= 0 &&
      !el.matches(':disabled') &&
      !el.closest('[inert]') &&
      el.getClientRects().length > 0,
  );
}

export interface PageOverlayModalProps {
  className: string;
  children: ReactNode;
  'aria-label'?: string;
  'aria-labelledby'?: string;
}

export function PageOverlayModal({
  className,
  children,
  ...aria
}: Readonly<PageOverlayModalProps>) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;

    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    openOverlays.push(dialog);
    if (!dialog.contains(document.activeElement)) dialog.focus({ preventScroll: true });

    // Tab and Shift+Tab wrap around the overlay's controls.
    const wrapTab = (event: KeyboardEvent) => {
      if (event.key !== 'Tab' || openOverlays.at(-1) !== dialog) return;
      const controls = tabbables(dialog);
      const first = controls[0];
      const last = controls.at(-1);
      const active = document.activeElement;
      if (!first || !last) {
        event.preventDefault();
        dialog.focus({ preventScroll: true });
      } else if (event.shiftKey && (active === first || active === dialog)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };
    // Focus that leaves the newest overlay another way, such as a screen
    // reader moving to the page behind it, goes back to the overlay.
    const keepFocusInside = (event: FocusEvent) => {
      if (openOverlays.at(-1) !== dialog) return;
      if (event.target instanceof Node && !dialog.contains(event.target)) {
        dialog.focus({ preventScroll: true });
      }
    };
    document.addEventListener('keydown', wrapTab);
    document.addEventListener('focusin', keepFocusInside);

    return () => {
      document.removeEventListener('keydown', wrapTab);
      document.removeEventListener('focusin', keepFocusInside);
      openOverlays.splice(openOverlays.indexOf(dialog), 1);
      if (previous?.isConnected) previous.focus({ preventScroll: true });
    };
  }, []);

  return (
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      tabIndex={-1}
      className={cn(
        'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--focus-ring)',
        className,
      )}
      {...aria}
    >
      {children}
    </div>
  );
}
