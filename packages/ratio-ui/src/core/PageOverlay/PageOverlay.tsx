// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import type React from 'react';
import type { Status } from '../../tokens/colors';
import { cn } from '../../utils/cn';
import { PageOverlayModal } from './PageOverlay.client';

/** Props for {@link PageOverlay} */
export interface PageOverlayProps {
  /** Status affecting overlay tint */
  status?: Status;
  /**
   * Whether to render as fullscreen overlay (default: true). A fullscreen
   * overlay is a modal dialog: it takes focus when it opens, keeps it while
   * it is open and gives it back when it closes.
   */
  fullScreen?: boolean;
  /** Custom className for the overlay container */
  className?: string;
  /** Child components to display inside the overlay */
  children: React.ReactNode;
  /** Accessible name of the overlay, when no element in it names it. */
  'aria-label'?: string;
  /** Id of the element that names the overlay, usually its heading. */
  'aria-labelledby'?: string;
}

const statusOverlayClasses: Record<Status, string> = {
  neutral: 'bg-black/90',
  info: 'bg-info-950/95',
  success: 'bg-success-950/95',
  warning: 'bg-warning-950/95',
  error: 'bg-error-950/95',
};

/**
 * Generic fullscreen page overlay component.
 *
 * Use this for critical content that should cover the UI, such as:
 * - Fatal errors (status="error")
 * - Loading states
 * - Important messages
 * - Maintenance notices
 *
 * @example
 * ```tsx
 * <PageOverlay status="error" aria-label="Fatal error">
 *   <ErrorBlock type="server-error" status="error">
 *     <ErrorBlock.Title>Fatal Error</ErrorBlock.Title>
 *     <ErrorBlock.Description>The application encountered a critical error.</ErrorBlock.Description>
 *   </ErrorBlock>
 * </PageOverlay>
 * ```
 */
export function PageOverlay({
  status = 'neutral',
  fullScreen = true,
  className,
  children,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
}: Readonly<PageOverlayProps>) {
  const overlayClassName = cn(
    fullScreen ? 'fixed inset-0 z-50' : 'relative',
    statusOverlayClasses[status],
    'flex items-center justify-center p-4 sm:p-10',
    className,
  );
  const panel = (
    <div className="w-full max-w-2xl bg-card rounded-lg shadow-(--panel-shadow) p-6 sm:p-8">
      {children}
    </div>
  );

  if (fullScreen) {
    return (
      <PageOverlayModal
        className={overlayClassName}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
      >
        {panel}
      </PageOverlayModal>
    );
  }

  // Inline, the overlay covers only its own box and leaves the page usable,
  // so it neither takes focus nor marks the page behind it inert.
  return (
    <div
      className={overlayClassName}
      role="dialog"
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      aria-live="assertive"
    >
      {panel}
    </div>
  );
}
