// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

'use client';

import type React from 'react';
import { ActionButton, type ActionButtonProps, type ActionButtonSize } from '../ActionButton';
import { cn } from '../../utils/cn';
import { useCopyToClipboard } from '../../hooks/useCopyToClipboard';
import { CopyStateIcon } from '../CopyStateIcon';

/** Built-in text of `CopyButton`. Each entry falls back to English. */
export interface CopyButtonLabels {
  /** Visible text with `showLabel`. @default 'Copy' */
  copy?: string;
  /** Visible text after copying. @default 'Copied' */
  copied?: string;
}

type CopyButtonOwnProps = {
  /** Text copied to the clipboard when pressed. */
  value: string;
  /** Show the "Copy"/"Copied" text beside the icon. Default false (icon-only). */
  showLabel?: boolean;
  /** @deprecated Use `showLabel`. Still honoured until the next major. */
  withLabel?: boolean;
  /** Icon size in px. Defaults to 16. */
  iconSize?: number;
  /** Frame size, forwarded to ActionButton. Defaults to `md`. */
  size?: ActionButtonSize;
  /** Accessible name + tooltip. @default 'Copy to clipboard' */
  'aria-label'?: string;
  /** @deprecated Use the native `aria-label`. Still honoured until the next major. */
  ariaLabel?: string;
  /** Built-in text. Each entry falls back to English. */
  labels?: CopyButtonLabels;
  /** Fired with the value after a successful copy. */
  onCopy?: (value: string) => void;
  className?: string;
  /** @deprecated Use `data-testid`. Still honoured until the next major. */
  testId?: string;
};

/** The root is an `ActionButton`: `id`, `data-*` and `aria-*` land on its `<button>`. */
export type CopyButtonProps = Omit<
  ActionButtonProps,
  keyof CopyButtonOwnProps | 'children' | 'onClick' | 'onPress' | 'title'
> &
  CopyButtonOwnProps;

/**
 * Standalone copy-to-clipboard affordance: swaps its icon to a check (with a
 * teal "pop") and optionally shows "Copied" feedback.
 *
 * Composes `ActionButton`, so it inherits the shared chrome — focus ring,
 * press `active:scale`, sizes, hover, and the re-skinnable `--action-button-*`
 * tokens — and stays consistent with other action buttons (e.g. CodeBlock's
 * copy button). The success animation lives in `CopyStateIcon`; the clipboard
 * behaviour in `useCopyToClipboard`.
 *
 * Its `'use client'` boundary is the reason it stays a separate component:
 * server components (e.g. `forms/TextField` via `showCopyToClipboard`) can
 * embed a copy affordance without themselves becoming client components.
 *
 * Renders ghost (border dropped) so it reads as a quiet affordance in trailing
 * slots.
 *
 * @example
 * ```tsx
 * <CopyButton value="demo_api_key_abc123" aria-label="Copy API key" />
 * <CopyButton value={url} showLabel />
 * ```
 *
 * @beta This component is experimental — prop shape may change before release.
 */
export const CopyButton: React.FC<CopyButtonProps> = ({
  value,
  showLabel,
  withLabel,
  iconSize = 16,
  size = 'md',
  'aria-label': ariaLabelAttr,
  ariaLabel,
  onCopy,
  className,
  testId,
  labels,
  ...rest
}) => {
  const { copied, copy } = useCopyToClipboard({ onCopy });
  const name = ariaLabelAttr ?? ariaLabel ?? 'Copy to clipboard';
  const labelShown = showLabel ?? withLabel ?? false;

  return (
    <ActionButton
      {...rest}
      aria-label={name}
      title={name}
      size={size}
      onClick={() => copy(value)}
      data-copied={copied || undefined}
      {...(testId === undefined ? {} : { 'data-testid': testId })}
      // Ghost: drop ActionButton's default border so it reads as a quiet
      // affordance (in inputs, toolbars, beside values). Chrome stays.
      className={cn('[--action-button-border:transparent]', className)}
    >
      <CopyStateIcon copied={copied} size={iconSize} />
      {labelShown && (
        <span className={cn('text-xs font-semibold', copied && 'text-(--primary)')}>
          {copied ? (labels?.copied ?? 'Copied') : (labels?.copy ?? 'Copy')}
        </span>
      )}
    </ActionButton>
  );
};

CopyButton.displayName = 'CopyButton';
