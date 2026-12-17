// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

'use client';

import type React from 'react';
import { Fragment, useEffect, useRef, useState } from 'react';

import { cn } from '../../utils/cn';

export type ToggleGridSize = 'sm' | 'md';

export interface ToggleGridRow {
  /** Stable identity; the first half of a cell key. */
  id: string;
  /** Header at the start of the row. */
  label: React.ReactNode;
  /** Spoken name of the row, when `label` is not plain text. */
  name?: string;
  /**
   * Any CSS colour. Fills the row header and the row's selected cells, so
   * each row reads as its own thing — a note, a person, a track.
   */
  color?: string;
}

export interface ToggleGridColumn {
  /** Stable identity; the second half of a cell key. */
  id: string;
  /** Footer under the column. Omit on every column to drop the footer row. */
  label?: React.ReactNode;
  /** Spoken name of the column, when `label` is missing or not plain text. */
  name?: string;
  /** A brighter cell, to mark the start of a group: the beat, the hour. */
  emphasized?: boolean;
}

/** What changed, alongside the new set of keys. */
export interface ToggleGridChange {
  row: string;
  column: string;
  selected: boolean;
}

/**
 * What a cell carries besides being on. `span` is the one field the grid
 * reads: how many columns the cell covers. Everything else is the app's —
 * velocity, accent, a note on a booking — stored and handed back untouched.
 */
export interface ToggleGridCellData {
  span?: number;
}

/** A cell's new data, alongside the new map. `data` is `undefined` when the entry was removed. */
export interface ToggleGridCellDataChange<T extends ToggleGridCellData = ToggleGridCellData> {
  row: string;
  column: string;
  data: T | undefined;
}

/** Built-in text of `ToggleGrid`, spoken as a cell's length is set. Each entry falls back to English. */
export interface ToggleGridLabels {
  /** Announced when an on cell is picked up, waiting for its length. */
  pickedUp?: (cell: string) => string;
  /** Announced when a cell's length is set. */
  length?: (cell: string, span: number) => string;
  /** Announced when a picked-up cell is put down again. */
  putDown?: string;
}

/** HTML attributes `ToggleGrid` passes to its root, less the ones it defines itself. */
type ToggleGridHTMLAttributes = Omit<
  React.HTMLAttributes<HTMLDivElement>,
  'children' | 'className' | 'role'
>;

/**
 * Other HTML attributes (`id`, `data-*`, `aria-*`, event handlers) reach the
 * root `<div role="group">`.
 */
export interface ToggleGridProps<T extends ToggleGridCellData = ToggleGridCellData>
  extends ToggleGridHTMLAttributes {
  rows: ToggleGridRow[];
  columns: ToggleGridColumn[];
  /** Controlled selection: the keys (see `toggleGridKey`) of the cells that are on. */
  selectedKeys?: Iterable<string>;
  /** Uncontrolled start selection. */
  defaultSelectedKeys?: Iterable<string>;
  /**
   * Name for native form submission: one entry per cell that is on, each the
   * cell's key (see `toggleGridKey`), so `formData.getAll(name)` lists them.
   */
  name?: string;
  /** Fires with the whole new selection and the one cell that changed. */
  onSelectionChange?: (keys: Set<string>, change: ToggleGridChange) => void;
  /**
   * Data per on cell, by key. The grid reads one field, `span`: how many
   * columns the cell covers — a held note, a booking over several hours;
   * absent means one. The rest of each object is the app's and comes back
   * untouched. Plain JSON, so it is stored and rendered on the server as it
   * is. Giving `cellData`, `defaultCellData` or `onCellDataChange` turns
   * lengths on: pressing an on cell picks it up, a later cell in the row
   * sets the length, the same cell again shortens it to one and then turns
   * it off; Shift+arrow adjusts by one from the keyboard. Turning a cell
   * off removes its entry.
   */
  cellData?: Record<string, T>;
  /** Uncontrolled start data. */
  defaultCellData?: Record<string, T>;
  /** Fires with the whole new map and the one cell whose data changed. */
  onCellDataChange?: (cellData: Record<string, T>, change: ToggleGridCellDataChange<T>) => void;
  /** Column to frame — the step that is playing, the hour it is now. */
  activeColumn?: string | null;
  /**
   * Keep `activeColumn` in view: when it leaves the visible part of a grid
   * wider than its box, the grid scrolls on so that column is the first in
   * view, a page at a time, as a sequencer follows its playhead. Smooth,
   * unless the reader prefers reduced motion. Row headers stay put while
   * the steps scroll.
   */
  followActive?: boolean;
  /**
   * The least width of a column, any CSS length. Columns share the room
   * above it; below it the grid scrolls sideways. The default follows
   * `size` (1.25rem, 1.5rem); a sequencer played with a finger wants about
   * `2.25rem`.
   */
  columnWidth?: string;
  /**
   * Makes each row header a button; pressed with the row's id. For hearing a
   * note or opening a person.
   */
  onRowPress?: (rowId: string) => void;
  /**
   * Spoken name of a cell. A cell that covers several columns also gets its
   * length and its last column.
   * @default `${row}, ${column}` — or `${row}, ${column} to ${last column}`
   */
  cellName?: (
    row: ToggleGridRow,
    column: ToggleGridColumn,
    span: number,
    last: ToggleGridColumn,
  ) => string;
  /** Cell height. @default 'md' */
  size?: ToggleGridSize;
  isDisabled?: boolean;
  /**
   * Plain markup, nothing to press: the grid as a picture of the data. Needs
   * no JavaScript, so a server component can render a saved melody or a
   * booked week with it.
   */
  readOnly?: boolean;
  labels?: ToggleGridLabels;
  /** Accessible name of the grid. */
  'aria-label'?: string;
  className?: string;
  /** @deprecated Use `data-testid`. Still honoured until the next major. */
  testId?: string;
}

/** The key of one cell in `selectedKeys` and `cellData`. */
export const toggleGridKey = (row: string, column: string): string => `${row}:${column}`;

const SIZE = {
  sm: { cell: 'h-7', header: 'h-7 px-1.5 text-xs', column: '1.25rem' },
  md: { cell: 'h-9', header: 'h-9 px-2 text-sm', column: '1.5rem' },
} as const;

const DEFAULT_LABELS: Required<ToggleGridLabels> = {
  pickedUp: (cell) =>
    `${cell} picked up. Press a later step to set its length, press it again to shorten or remove it, or press Escape.`,
  length: (cell, span) => `${cell}: ${span} ${span === 1 ? 'step' : 'steps'}.`,
  putDown: 'Put down.',
};

const textOf = (node: React.ReactNode): string | undefined =>
  typeof node === 'string' || typeof node === 'number' ? String(node) : undefined;

/**
 * ToggleGrid — a matrix of on/off cells with a header per row and a label
 * per column: which notes play on which beats, who is free at which hour.
 * Each cell is a pressed/unpressed button, so the grid is read and worked
 * cell by cell with a keyboard too. `activeColumn` frames one column, for a
 * playhead or the present hour; a row `color` carries through to its
 * selected cells.
 *
 * Selection is a set of `row:column` keys — build them with `toggleGridKey`.
 * Controlled with `selectedKeys` + `onSelectionChange`, or uncontrolled with
 * `defaultSelectedKeys`. `cellData` carries what a cell is besides on: its
 * `span` in columns — a held note — and whatever the app adds, as a plain
 * map by key, controlled or uncontrolled the same way.
 *
 * `readOnly` renders the grid as plain markup for a server component to show
 * saved data with.
 *
 * @example
 * ```tsx
 * <ToggleGrid
 *   aria-label="Melody"
 *   rows={[{ id: 'c', label: 'C', color: 'oklch(0.82 0.1 25)' }, { id: 'e', label: 'E' }]}
 *   columns={Array.from({ length: 8 }, (_, i) => ({ id: String(i), emphasized: i % 4 === 0 }))}
 *   selectedKeys={cells}
 *   onSelectionChange={setCells}
 *   cellData={notes}
 *   onCellDataChange={setNotes}
 *   activeColumn={String(step)}
 * />
 * ```
 *
 * @beta This component is experimental — prop shape may change before release.
 */
export function ToggleGrid<T extends ToggleGridCellData = ToggleGridCellData>({
  rows,
  columns,
  selectedKeys,
  defaultSelectedKeys,
  name,
  onSelectionChange,
  cellData: cellDataProp,
  defaultCellData,
  onCellDataChange,
  activeColumn,
  followActive = false,
  columnWidth,
  onRowPress,
  cellName,
  size = 'md',
  isDisabled = false,
  readOnly = false,
  labels,
  'aria-label': ariaLabel,
  className,
  testId,
  ...rest
}: Readonly<ToggleGridProps<T>>) {
  const text = { ...DEFAULT_LABELS, ...labels };
  const [inner, setInner] = useState(() => new Set(defaultSelectedKeys ?? []));
  const selected = selectedKeys !== undefined ? new Set(selectedKeys) : inner;
  const [innerData, setInnerData] = useState<Record<string, T>>(() => defaultCellData ?? {});
  const cellData = cellDataProp ?? innerData;
  const spansEnabled =
    cellDataProp !== undefined || defaultCellData !== undefined || onCellDataChange !== undefined;
  const interactive = !readOnly && !isDisabled;

  // The cell that waits for its length — picked up by a press, put down by
  // the next press, by Escape, or by setting the length.
  const [pending, setPending] = useState<{ key: string; row: string; index: number } | null>(null);
  const [status, setStatus] = useState('');

  const columnIndex = new Map(columns.map((c, i) => [c.id, i]));
  const spanOf = (key: string) => Math.max(1, Math.floor(cellData[key]?.span ?? 1));

  const commitSelection = (next: Set<string>, change: ToggleGridChange) => {
    if (selectedKeys === undefined) setInner(next);
    onSelectionChange?.(next, change);
  };
  const commitData = (next: Record<string, T>, change: ToggleGridCellDataChange<T>) => {
    if (cellDataProp === undefined) setInnerData(next);
    onCellDataChange?.(next, change);
  };

  const nameOf = (row: ToggleGridRow, column: ToggleGridColumn, span = 1) => {
    const index = columnIndex.get(column.id) ?? 0;
    const last = columns[Math.min(columns.length - 1, index + span - 1)] ?? column;
    if (cellName) return cellName(row, column, span, last);
    const rowName = row.name ?? textOf(row.label) ?? row.id;
    const colName = (c: ToggleGridColumn) => c.name ?? textOf(c.label) ?? c.id;
    return span > 1
      ? `${rowName}, ${colName(column)} to ${colName(last)}`
      : `${rowName}, ${colName(column)}`;
  };

  const toggle = (row: ToggleGridRow, column: ToggleGridColumn) => {
    const key = toggleGridKey(row.id, column.id);
    const next = new Set(selected);
    const on = !next.has(key);
    if (on) next.add(key);
    else next.delete(key);
    commitSelection(next, { row: row.id, column: column.id, selected: on });
    if (!on && cellData[key] !== undefined) {
      const rest = { ...cellData };
      delete rest[key];
      commitData(rest, { row: row.id, column: column.id, data: undefined });
    }
  };

  /** Give a cell a length, dropping the cells it now covers from the selection. */
  const setSpan = (row: ToggleGridRow, column: ToggleGridColumn, span: number) => {
    const key = toggleGridKey(row.id, column.id);
    const start = columnIndex.get(column.id) ?? 0;
    const clamped = Math.max(1, Math.min(columns.length - start, span));
    // The cells the bar now covers go off, data and all — the same as turning
    // them off — so a stale length cannot come back when one is turned on later.
    const covered = columns
      .slice(start + 1, start + clamped)
      .map((c) => toggleGridKey(row.id, c.id))
      .filter((k) => selected.has(k) || cellData[k] !== undefined);
    const next = { ...cellData };
    covered.forEach((k) => {
      delete next[k];
    });
    // Only the length changes; the app's own fields on the cell stay.
    const { span: _span, ...rest } = (cellData[key] ?? {}) as T;
    const data = (clamped === 1 ? rest : { ...rest, span: clamped }) as T;
    if (Object.keys(data).length === 0) delete next[key];
    else next[key] = data;
    commitData(next, { row: row.id, column: column.id, data: next[key] });

    const coveredOn = covered.filter((k) => selected.has(k));
    if (coveredOn.length > 0) {
      const sel = new Set(selected);
      coveredOn.forEach((k) => {
        sel.delete(k);
      });
      const lastCovered = coveredOn[coveredOn.length - 1]!;
      commitSelection(sel, {
        row: row.id,
        column: lastCovered.slice(row.id.length + 1),
        selected: false,
      });
    }
    setStatus(text.length(nameOf(row, column, clamped), clamped));
  };

  const press = (row: ToggleGridRow, column: ToggleGridColumn) => {
    if (!interactive) return;
    const key = toggleGridKey(row.id, column.id);
    const index = columnIndex.get(column.id) ?? 0;
    if (!spansEnabled) {
      toggle(row, column);
      return;
    }
    if (pending) {
      const picked = pending;
      setPending(null);
      if (picked.key === key) {
        // The same cell: shorten a long one to one step, remove a short one.
        if (spanOf(key) > 1) setSpan(row, column, 1);
        else toggle(row, column);
        return;
      }
      if (picked.row === row.id && index > picked.index) {
        const startColumn = columns[picked.index];
        if (startColumn) setSpan(row, startColumn, index - picked.index + 1);
        return;
      }
      // Anywhere else: the pick-up is dropped and the press is an ordinary one.
    }
    if (selected.has(key)) {
      setPending({ key, row: row.id, index });
      setStatus(text.pickedUp(nameOf(row, column, spanOf(key))));
      return;
    }
    toggle(row, column);
  };

  const onCellKeyDown = (e: React.KeyboardEvent, row: ToggleGridRow, column: ToggleGridColumn) => {
    if (!interactive) return;
    if (e.key === 'Escape') {
      if (pending) {
        setPending(null);
        setStatus(text.putDown);
      }
      return;
    }
    if (!spansEnabled || !e.shiftKey) return;
    const key = toggleGridKey(row.id, column.id);
    if (!selected.has(key)) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      setPending(null);
      setSpan(row, column, spanOf(key) + (e.key === 'ArrowRight' ? 1 : -1));
    }
  };

  const s = SIZE[size];
  const hasFooter = columns.some((c) => c.label !== undefined);
  const activeIndex = activeColumn != null ? columnIndex.get(activeColumn) : undefined;

  // Following the playhead: when the active column leaves the box, scroll
  // so it is the first column after the row headers — a page at a time, not
  // a creep. Only a grid wider than its box scrolls at all. The column's
  // place comes from any cell that covers it: a held note is one cell over
  // several columns, so the column is found by index, not by id.
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = scroller.current;
    if (!followActive || !box || activeIndex === undefined) return;
    if (box.scrollWidth <= box.clientWidth) return;
    let cell: HTMLElement | undefined;
    let from = 0;
    let span = 1;
    for (const el of box.querySelectorAll<HTMLElement>('[data-column-index]')) {
      const start = Number(el.dataset.columnIndex);
      const width = Number(el.dataset.columnSpan ?? 1);
      if (start <= activeIndex && activeIndex < start + width) {
        cell = el;
        from = start;
        span = width;
        if (width === 1) break;
      }
    }
    if (!cell) return;
    const header = box.querySelector<HTMLElement>('[data-row-header]');
    const grid = cell.parentElement;
    const gap = grid ? parseFloat(getComputedStyle(grid).columnGap) || 0 : 0;
    const boxRect = box.getBoundingClientRect();
    const rect = cell.getBoundingClientRect();
    // One column of a cell that covers several: the cell's width less the gaps, shared.
    const columnWidthPx = (rect.width - gap * (span - 1)) / span;
    const left =
      rect.left - boxRect.left + box.scrollLeft + (activeIndex - from) * (columnWidthPx + gap);
    const headerWidth = header ? header.getBoundingClientRect().width : 0;
    const visibleFrom = box.scrollLeft + headerWidth;
    const visibleTo = box.scrollLeft + box.clientWidth;
    if (left >= visibleFrom && left + columnWidthPx <= visibleTo) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    box.scrollTo({
      left: Math.max(0, left - headerWidth - gap),
      behavior: reduce ? 'auto' : 'smooth',
    });
  }, [followActive, activeIndex]);

  return (
    <div
      {...rest}
      ref={scroller}
      role="group"
      aria-label={ariaLabel}
      // `testId` only when given, so a `data-testid` in `rest` is not overwritten.
      {...(testId === undefined ? {} : { 'data-testid': testId })}
      className={cn('overflow-x-auto', isDisabled && 'opacity-60', className)}
    >
      <div
        // At least as wide as its columns, so the grid's own box spans the
        // scroll and the sticky row headers can stay in it; wider boxes share
        // the room among the columns.
        className="grid min-w-max gap-1"
        style={{
          gridTemplateColumns: `auto repeat(${columns.length}, minmax(${columnWidth ?? s.column}, 1fr))`,
        }}
      >
        {rows.map((row) => {
          const headerClass = cn(
            'flex items-center justify-center rounded-lg font-bold',
            // Stuck to the left edge, so the row keeps its name while the
            // steps scroll under it.
            'sticky left-0 z-10',
            row.color ? 'text-(--text-dark)' : 'bg-card text-(--text)',
            s.header,
          );
          const headerStyle = row.color ? { background: row.color } : undefined;
          const cells: React.ReactNode[] = [];
          for (let i = 0; i < columns.length; i++) {
            const column = columns[i]!;
            const key = toggleGridKey(row.id, column.id);
            const on = selected.has(key);
            const span = on && spansEnabled ? Math.min(spanOf(key), columns.length - i) : 1;
            const active = activeIndex !== undefined && activeIndex >= i && activeIndex < i + span;
            const isPending = pending?.key === key;
            const name = nameOf(row, column, span);
            const cellClass = cn(
              'rounded-lg border-2 outline-none focus-visible:outline-hidden',
              'transition-[background-color,border-color,transform,box-shadow] duration-150',
              'focus-visible:ring-2 focus-visible:ring-(--focus-ring)',
              s.cell,
              on
                ? cn('border-transparent', !row.color && 'bg-(--primary)')
                : cn('border-border-1', column.emphasized ? 'bg-card-hover' : 'bg-card'),
              interactive && 'cursor-pointer',
              interactive && !on && 'hover:border-border-2',
              isDisabled && 'cursor-not-allowed',
              active && 'border-(--primary)',
              active && on && span === 1 && 'scale-105',
              isPending && 'shadow-[0_0_0_3px_var(--focus-ring)]',
            );
            const cellStyle: React.CSSProperties = {
              ...(on && row.color ? { background: row.color } : {}),
              ...(span > 1 ? { gridColumn: `span ${span}` } : {}),
            };
            cells.push(
              readOnly ? (
                <span
                  key={column.id}
                  role="img"
                  aria-label={`${name}${on ? ', on' : ', off'}`}
                  data-column-index={i}
                  data-column-span={span > 1 ? span : undefined}
                  className={cellClass}
                  style={cellStyle}
                />
              ) : (
                <button
                  key={column.id}
                  type="button"
                  aria-label={name}
                  aria-pressed={on}
                  disabled={isDisabled}
                  data-column-index={i}
                  data-column-span={span > 1 ? span : undefined}
                  onClick={() => press(row, column)}
                  onKeyDown={(e) => onCellKeyDown(e, row, column)}
                  className={cellClass}
                  style={cellStyle}
                />
              ),
            );
            i += span - 1;
          }
          return (
            <Fragment key={row.id}>
              {onRowPress && !readOnly ? (
                <button
                  type="button"
                  disabled={isDisabled}
                  data-row-header
                  onClick={() => onRowPress(row.id)}
                  className={cn(
                    headerClass,
                    'cursor-pointer outline-none focus-visible:outline-hidden transition-transform',
                    'focus-visible:ring-2 focus-visible:ring-(--focus-ring)',
                    'active:scale-105 disabled:cursor-not-allowed',
                  )}
                  style={headerStyle}
                >
                  {row.label}
                </button>
              ) : (
                <div data-row-header className={headerClass} style={headerStyle}>
                  {row.label}
                </div>
              )}
              {cells}
            </Fragment>
          );
        })}
        {hasFooter && (
          <>
            <span className="sticky left-0" />
            {columns.map((column) => (
              <span
                key={column.id}
                aria-hidden
                className={cn(
                  'text-center text-xs font-semibold tabular-nums',
                  activeColumn != null && column.id === activeColumn
                    ? 'text-(--primary)'
                    : 'text-(--text-subtle)',
                )}
              >
                {column.label}
              </span>
            ))}
          </>
        )}
      </div>
      {name &&
        [...selected].map((key) => (
          <input key={key} type="hidden" name={name} value={key} disabled={isDisabled} />
        ))}
      {spansEnabled && !readOnly && (
        <span className="sr-only" aria-live="polite">
          {status}
        </span>
      )}
    </div>
  );
}
