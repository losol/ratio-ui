// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

'use client';

import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import {
  SearchField as AriaSearchField,
  type SearchFieldProps as AriaSearchFieldProps,
  Input,
} from 'react-aria-components';
import { ActionButton } from '../../core/ActionButton';
import { Kbd } from '../../core/Kbd';
import { useKeyboardShortcut, shortcutLabel } from '../../hooks';
import { Search, X } from '../../icons';
import { cn } from '../../utils/cn';

export type SearchFieldSize = 'sm' | 'md' | 'lg';

/** Built-in text of `SearchField`. Each entry falls back to English. */
export interface SearchFieldLabels {
  /** Name of the clear button. @default 'Clear search' */
  clear?: string;
}

type SearchFieldOwnProps = {
  /** Ref to the field's root `<div>`. */
  ref?: React.Ref<HTMLDivElement>;
  value?: string;
  onChange?: (value: string) => void;
  /** Fires on Enter. Mirrors React Aria. */
  onSubmit?: (value: string) => void;
  /** Fires when the field is cleared (clear button or Escape). Mirrors React Aria. */
  onClear?: () => void;
  placeholder?: string;
  /**
   * Size — same `sm | md | lg` scale as Button. `sm` is the compact variant
   * for sidebars and toolbars. @default 'md'
   */
  size?: SearchFieldSize;
  /**
   * Global keyboard shortcut that focuses the field, e.g. `'mod+k'` (⌘K on
   * Apple platforms, Ctrl+K elsewhere) or `'/'`. A single-key shortcut works
   * on every keyboard layout and never fires while the user types in another
   * field. Shows a `Kbd` hint inside the field while it's empty and
   * unfocused. Built on the generic `useKeyboardShortcut` hook.
   */
  shortcut?: string;
  /** Name for native form submission. Mirrors React Aria. */
  name?: string;
  autoFocus?: boolean;
  'aria-label'?: string;
  className?: string;
  isDisabled?: boolean;
  /** Built-in text. Each entry falls back to English. */
  labels?: SearchFieldLabels;
  /** Debounce delay in milliseconds for `onChange`. Default: 300ms */
  debounce?: number;
  /** @deprecated Use `data-testid`. Still honoured until the next major. */
  testId?: string;
};

/**
 * Other React Aria `SearchField` props reach the field, less the ones
 * `SearchField` defines itself. `data-*` attributes (such as `data-testid`)
 * land on the root `div`; `id` lands on the `<input>`, where React Aria puts it.
 */
export type SearchFieldProps = Omit<
  AriaSearchFieldProps,
  keyof SearchFieldOwnProps | 'children' | 'className' | 'style'
> &
  SearchFieldOwnProps;

/** Per-size input metrics + icon/clear placement. */
const SIZES: Record<
  SearchFieldSize,
  { input: string; icon: string; iconWrap: string; clearWrap: string }
> = {
  sm: {
    input:
      'w-full appearance-none rounded-lg border border-border-1 bg-card text-(--text) ' +
      'py-1.5 pl-8 pr-8 text-[13px] leading-tight ' +
      'focus:outline-hidden focus:ring-2 focus:ring-(--focus-ring)',
    icon: 'h-3.5 w-3.5',
    iconWrap: 'left-2.5',
    clearWrap: 'right-1.5',
  },
  // md/lg match Button's heights (~38px / ~50px) rather than the chunky
  // p-4/border-2 form default, so a SearchField sits level with buttons in
  // the same row.
  md: {
    input:
      'w-full appearance-none rounded-lg border border-border-1 bg-card text-(--text) ' +
      'py-2 pl-10 pr-10 text-sm leading-tight ' +
      'focus:outline-hidden focus:ring-2 focus:ring-(--focus-ring)',
    icon: 'h-4.5 w-4.5',
    iconWrap: 'left-3',
    clearWrap: 'right-2',
  },
  lg: {
    input:
      'w-full appearance-none rounded-lg border border-border-1 bg-card text-(--text) ' +
      'py-3 pl-11 pr-12 text-base leading-tight ' +
      'focus:outline-hidden focus:ring-2 focus:ring-(--focus-ring)',
    icon: 'h-5 w-5',
    iconWrap: 'left-3.5',
    clearWrap: 'right-2.5',
  },
};

/**
 * SearchField — a search input with magnifier, clear button, and proper
 * semantics, built on React Aria's SearchField. The clear button appears
 * when the field has content (it's an `ActionButton`, wired up by React
 * Aria's context — Escape clears too), and `onChange` is debounced
 * (300ms default).
 *
 * @example
 * <SearchField
 *   size="sm"
 *   value={query}
 *   onChange={setQuery}
 *   placeholder="Filter types…"
 *   aria-label="Filter resource types"
 * />
 */
export function SearchField({
  value,
  defaultValue,
  onChange,
  onSubmit,
  onClear,
  placeholder = 'Search...',
  size = 'md',
  shortcut,
  name,
  autoFocus,
  'aria-label': ariaLabel,
  className,
  isDisabled,
  debounce = 300,
  testId,
  labels,
  ref,
  ...rest
}: SearchFieldProps) {
  // `defaultValue` is the start value of an uncontrolled field; without it
  // React Aria's own `defaultValue` would lose to the `value` passed below.
  const externalValue = value ?? defaultValue ?? '';
  const [internalValue, setInternalValue] = useState(externalValue);
  const s = SIZES[size];

  // Local ref (merged with the forwarded one) so the shortcut can focus
  // the inner input.
  const rootRef = useRef<HTMLDivElement | null>(null);
  const setRootRef = (node: HTMLDivElement | null) => {
    rootRef.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) ref.current = node;
  };
  useKeyboardShortcut(shortcut ?? '', () => rootRef.current?.querySelector('input')?.focus(), {
    enabled: !!shortcut && !isDisabled,
  });

  // Sync external value to internal
  useEffect(() => {
    setInternalValue(externalValue);
  }, [externalValue]);

  // Debounced onChange
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (onChange && internalValue !== externalValue) {
        onChange(internalValue);
      }
    }, debounce);

    return () => clearTimeout(timeout);
  }, [internalValue, externalValue, onChange, debounce]);

  return (
    <AriaSearchField
      {...rest}
      value={internalValue}
      onChange={setInternalValue}
      onSubmit={onSubmit}
      onClear={onClear}
      isDisabled={isDisabled}
      name={name}
      autoFocus={autoFocus}
      aria-label={ariaLabel}
      // `group` exposes React Aria's data-empty to the clear button below.
      className={cn('group', className)}
      ref={setRootRef}
      {...(testId === undefined ? {} : { 'data-testid': testId })}
    >
      <div className="relative">
        <div
          className={cn(
            'pointer-events-none absolute top-1/2 -translate-y-1/2 text-(--text-subtle)',
            s.iconWrap,
          )}
        >
          <Search className={s.icon} />
        </div>
        <Input
          placeholder={placeholder}
          // Hide WebKit's native search-cancel button — we render our own
          // ActionButton clear, and Safari/Chrome would otherwise show both.
          className={cn(
            s.input,
            '[&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none',
          )}
        />
        {shortcut && !isDisabled && (
          // Hint lives where the clear button appears: shown only while the
          // field is empty and unfocused. The trailing `!` is Tailwind v4's
          // important modifier — it lets focus-within's `hidden` win over
          // `group-data-empty:inline-flex` at equal specificity.
          <span
            aria-hidden
            className={cn(
              'pointer-events-none absolute top-1/2 hidden -translate-y-1/2',
              'group-data-empty:inline-flex group-focus-within:hidden!',
              s.clearWrap,
            )}
          >
            <Kbd>{shortcutLabel(shortcut)}</Kbd>
          </span>
        )}
        {/* React Aria wires this button to clear the field (ButtonContext).
              Hidden while the field is empty. */}
        <div
          className={cn('absolute top-1/2 -translate-y-1/2 group-data-empty:hidden', s.clearWrap)}
        >
          <ActionButton
            round
            size="sm"
            variant="ghost"
            aria-label={labels?.clear ?? 'Clear search'}
            className="border-0 text-(--text-muted)"
          >
            <X className="h-3.5 w-3.5" />
          </ActionButton>
        </div>
      </div>
    </AriaSearchField>
  );
}

SearchField.displayName = 'SearchField';
