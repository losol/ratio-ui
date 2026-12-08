// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

'use client';

import type React from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Search as SearchIcon } from '../../icons';
import { Kbd } from '../Kbd';

export interface CommandPaletteItem {
  id: string;
  title: string;
  /** Plain-text description / excerpt. Rendered as text — safe from injection. */
  description?: string;
  /**
   * Highlight ranges into `description`, as `[start, end)` character offsets
   * (e.g. search-term matches). The component renders `<mark>` around each range
   * itself — no HTML is injected. Out-of-bounds or overlapping ranges are
   * clamped/skipped.
   */
  highlights?: ReadonlyArray<readonly [start: number, end: number]>;
  /**
   * @deprecated Raw HTML string, injected via `dangerouslySetInnerHTML`. Only
   * pass trusted or pre-sanitized HTML — untrusted values are an XSS vector.
   * Prefer `description` + `highlights`, which are injection-safe. Ignored when
   * `description` is set. Removed in the next major.
   */
  descriptionHtml?: string;
}

export interface CommandPaletteProps {
  /** Items to display in the results list */
  items: CommandPaletteItem[];
  /** Called when an item is selected (click or Enter) */
  onSelect: (item: CommandPaletteItem) => void;
  /** Called when the input query changes */
  onQueryChange: (query: string) => void;
  /** Placeholder for the search input */
  placeholder?: string;
  /** Global keyboard shortcut to open (default: Cmd+K / Ctrl+K) */
  shortcut?: 'cmd+k' | 'cmd+j' | 'cmd+p';
  /** Keyboard shortcut hint displayed on trigger button */
  shortcutHint?: string;
  /** Message when query is entered but no items match. {query} is replaced with the current query. @deprecated Use `labels.empty`. Still honoured until the next major. */
  emptyMessage?: string;
  className?: string;
  /** Built-in text. Each entry falls back to English. */
  labels?: CommandPaletteLabels;
}

/** Built-in text of `CommandPalette`. Each entry falls back to English. */
export interface CommandPaletteLabels {
  /** Shown when no item matches the query. @default (query) => `No results for “${query}”` */
  empty?: (query: string) => string;
}

const SHORTCUT_KEYS: Record<string, string> = {
  'cmd+k': 'k',
  'cmd+j': 'j',
  'cmd+p': 'p',
};

/**
 * Render `text` with `<mark>` wrapped around each highlight range. Ranges are
 * `[start, end)` character offsets; out-of-bounds ranges are clamped and
 * overlapping ones are skipped. Only text slices are emitted — no HTML is
 * injected, so this is safe for untrusted content.
 */
function renderHighlighted(
  text: string,
  ranges?: ReadonlyArray<readonly [number, number]>,
): React.ReactNode {
  if (!ranges?.length) return text;

  const normalized = ranges
    .map(([start, end]) => [Math.max(0, start), Math.min(text.length, end)] as const)
    .filter(([start, end]) => end > start)
    .sort((a, b) => a[0] - b[0]);

  const nodes: React.ReactNode[] = [];
  let cursor = 0;
  normalized.forEach(([start, end]) => {
    if (start < cursor) return; // overlaps a previous mark — skip
    if (start > cursor) nodes.push(text.slice(cursor, start));
    nodes.push(
      <mark key={start} className="rounded-sm bg-primary-100 text-(--text) dark:bg-primary-900/50">
        {text.slice(start, end)}
      </mark>,
    );
    cursor = end;
  });
  if (cursor < text.length) nodes.push(text.slice(cursor));
  return nodes;
}

/**
 * Command palette with trigger button, search input, keyboard navigation,
 * and result list. Implements the combobox + listbox ARIA pattern.
 *
 * Register a global keyboard shortcut (default Cmd+K) to open.
 */
export function CommandPalette({
  items,
  onSelect,
  onQueryChange,
  placeholder = 'Search...',
  shortcut = 'cmd+k',
  shortcutHint = '⌘K',
  emptyMessage,
  className = '',
  labels,
}: Readonly<CommandPaletteProps>) {
  const emptyText = (q: string) =>
    labels?.empty?.(q) ??
    (emptyMessage !== undefined
      ? emptyMessage.replace('{query}', q)
      : `No results for \u201c${q}\u201d`);
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);

  // The shortcut as `aria-keyshortcuts` spells it, e.g. `K`.
  const shortcutKey = SHORTCUT_KEYS[shortcut]?.toUpperCase();

  // Global keyboard shortcut
  useEffect(() => {
    const key = SHORTCUT_KEYS[shortcut];
    if (!key) return;

    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === key) {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
    };

    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [shortcut]);

  // Focus management + focus trap
  useEffect(() => {
    if (isOpen) {
      previousFocusRef.current = document.activeElement as HTMLElement;
      requestAnimationFrame(() => inputRef.current?.focus());

      // Trap Tab key inside the dialog
      const trapFocus = (e: KeyboardEvent) => {
        if (e.key !== 'Tab') return;
        const dialog = dialogRef.current;
        if (!dialog) return;

        const focusable = dialog.querySelectorAll<HTMLElement>(
          'input, button, [tabindex]:not([tabindex="-1"])',
        );
        if (focusable.length === 0) return;

        const first = focusable[0]!;
        const last = focusable[focusable.length - 1]!;

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      };

      document.addEventListener('keydown', trapFocus);
      return () => document.removeEventListener('keydown', trapFocus);
    } else {
      previousFocusRef.current?.focus();
    }
  }, [isOpen]);

  // Start from a blank search each time the palette closes.
  const [wasOpen, setWasOpen] = useState(isOpen);
  if (wasOpen !== isOpen) {
    setWasOpen(isOpen);
    if (!isOpen) {
      setQuery('');
      setActiveIndex(0);
    }
  }

  const handleQueryChange = useCallback(
    (value: string) => {
      setQuery(value);
      setActiveIndex(0);
      onQueryChange(value);
    },
    [onQueryChange],
  );

  const handleSelect = useCallback(
    (item: CommandPaletteItem) => {
      onSelect(item);
      close();
    },
    [onSelect, close],
  );

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      close();
      return;
    }

    if (items.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, items.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && items[activeIndex]) {
      e.preventDefault();
      handleSelect(items[activeIndex]);
    }
  };

  return (
    <>
      {/* Trigger button */}
      <button
        type="button"
        onClick={open}
        className={`flex items-center gap-2 rounded-lg border border-border-1 px-3 py-1.5 text-sm text-(--text-subtle) transition-colors hover:border-border-2 hover:text-(--text) ${className}`}
        aria-keyshortcuts={shortcutKey ? `Meta+${shortcutKey} Control+${shortcutKey}` : undefined}
      >
        <SearchIcon aria-hidden="true" className="h-4 w-4" />
        {/* The visible text names the button (WCAG 2.5.3 Label in Name). On a
            narrow screen only the icon shows, and the placeholder stays as
            screen-reader text so the button keeps its name. */}
        <span className="sr-only sm:not-sr-only">{placeholder}</span>
        {shortcutHint && <Kbd className="hidden sm:inline-flex">{shortcutHint}</Kbd>}
      </button>

      {/* Dialog */}
      {isOpen && (
        // biome-ignore lint/a11y/noStaticElementInteractions: backdrop: a click outside the dialog closes it; Escape is handled on the same element
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-[20vh] bg-scrim"
          onClick={(e) => {
            if (e.target === e.currentTarget) close();
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') close();
          }}
          role="presentation"
        >
          <div
            ref={dialogRef}
            aria-label={placeholder}
            aria-modal="true"
            className="w-full max-w-lg rounded-xl bg-card shadow-(--panel-shadow)"
            role="dialog"
          >
            {/* Input */}
            <div className="flex items-center border-b border-border-1 px-4">
              <SearchIcon aria-hidden="true" className="mr-3 h-5 w-5 text-(--text-subtle)" />
              <input
                ref={inputRef}
                aria-activedescendant={
                  items.length > 0 ? `command-palette-option-${activeIndex}` : undefined
                }
                aria-autocomplete="list"
                aria-controls="command-palette-results"
                aria-expanded={items.length > 0}
                className="w-full bg-transparent py-4 text-base text-(--text) outline-none focus-visible:outline-hidden placeholder:text-(--text-subtle)"
                onChange={(e) => handleQueryChange(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={placeholder}
                role="combobox"
                type="search"
                value={query}
              />
              <Kbd className="ml-2">esc</Kbd>
            </div>

            {/* Results */}
            {items.length > 0 && (
              <ul
                className="max-h-80 overflow-y-auto p-2"
                id="command-palette-results"
                // biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: listbox driven by aria-activedescendant from the search input
                role="listbox"
              >
                {items.map((item, i) => (
                  // biome-ignore lint/a11y/useFocusableInteractive lint/a11y/useKeyWithClickEvents: options of an aria-activedescendant listbox: focus and keys stay on the search input
                  <li
                    key={item.id}
                    id={`command-palette-option-${i}`}
                    aria-selected={i === activeIndex}
                    className={`cursor-pointer rounded-lg px-4 py-3 ${
                      i === activeIndex
                        ? 'bg-primary-50 dark:bg-primary-900/30'
                        : 'hover:bg-card-hover/50'
                    }`}
                    onClick={() => handleSelect(item)}
                    // biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: option of the aria-activedescendant listbox above
                    role="option"
                  >
                    <div className="text-sm font-medium text-(--text)">{item.title}</div>
                    {item.description ? (
                      <div className="mt-1 line-clamp-2 text-xs text-(--text-subtle)">
                        {renderHighlighted(item.description, item.highlights)}
                      </div>
                    ) : (
                      // Deprecated fallback: trusted/pre-sanitized HTML only.
                      item.descriptionHtml && (
                        <div
                          className="mt-1 line-clamp-2 text-xs text-(--text-subtle)"
                          // biome-ignore lint/security/noDangerouslySetInnerHtml: deprecated `descriptionHtml` fallback, trusted, pre-sanitized HTML only (see the comment above)
                          dangerouslySetInnerHTML={{ __html: item.descriptionHtml }}
                        />
                      )
                    )}
                  </li>
                ))}
              </ul>
            )}

            {/* Empty state */}
            {query && items.length === 0 && (
              <div className="px-4 py-8 text-center text-sm text-(--text-subtle)">
                {emptyText(query)}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
