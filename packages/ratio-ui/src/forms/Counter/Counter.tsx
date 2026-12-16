// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

'use client';

import type React from 'react';
import { useId, useState } from 'react';
import { Button as AriaButton } from 'react-aria-components';

import { Minus, Plus } from '../../icons';
import { cn } from '../../utils/cn';

export type CounterSize = 'sm' | 'md' | 'lg';

/** Built-in text of `Counter`. Each entry falls back to English. */
export interface CounterLabels {
  /** Name of the − button. @default 'Decrease' */
  decrement?: string;
  /** Name of the + button. @default 'Increase' */
  increment?: string;
}

/**
 * HTML attributes `Counter` passes to its root, less the ones it defines
 * itself: `onChange` and `defaultValue` mean something else here.
 */
type CounterHTMLAttributes = Omit<
  React.HTMLAttributes<HTMLDivElement>,
  'children' | 'className' | 'role' | 'defaultValue' | 'onChange'
>;

/** Other HTML attributes (`id`, `data-*`, event handlers) reach the root `<div role="group">`. */
export interface CounterProps extends CounterHTMLAttributes {
  /** Controlled value. */
  value?: number;
  /** Uncontrolled start value. @default minValue, or 0 */
  defaultValue?: number;
  /** Name for native form submission: the number is submitted under it. */
  name?: string;
  /** Called with the new value on each press. */
  onChange?: (value: number) => void;
  minValue?: number;
  maxValue?: number;
  /** How far one press moves. @default 1 */
  step?: number;
  /**
   * The value as shown — with its unit, a sign, a word. Defaults to the
   * number itself.
   */
  formatValue?: (value: number) => React.ReactNode;
  /** Visible name, set before the pill. */
  label?: React.ReactNode;
  /** Accessible name when there is no visible `label`. */
  'aria-label'?: string;
  /** The element that names the counter, when there is no visible `label`: a `Setting`. */
  'aria-labelledby'?: string;
  /** The element that describes the counter: a `Setting`'s description. */
  'aria-describedby'?: string;
  /** Names of the two buttons. */
  labels?: CounterLabels;
  /** Height of the pill — same `sm | md | lg` scale as Button. @default 'md' */
  size?: CounterSize;
  isDisabled?: boolean;
  className?: string;
  /**
   * Also derives `<testId>-decrement` and `-increment` for the buttons.
   * `data-testid` lands on the root only.
   * @deprecated Use `data-testid`. Still honoured until the next major.
   */
  testId?: string;
}

const SIZE = {
  sm: { button: 'h-7 w-7', icon: 'h-3.5 w-3.5', value: 'min-w-10 text-sm', label: 'text-sm' },
  md: { button: 'h-9 w-9', icon: 'h-4 w-4', value: 'min-w-14 text-base', label: 'text-base' },
  lg: { button: 'h-10 w-10', icon: 'h-5 w-5', value: 'min-w-16 text-lg', label: 'text-lg' },
} as const;

const BUTTON = [
  'flex shrink-0 cursor-pointer items-center justify-center rounded-pill',
  'text-(--text) outline-none focus-visible:outline-hidden transition-colors',
  'hover:bg-[color-mix(in_srgb,var(--text)_7%,transparent)]',
  'pressed:bg-[color-mix(in_srgb,var(--text)_12%,transparent)]',
  'focus-visible:ring-2 focus-visible:ring-(--focus-ring)',
  'disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent',
  // At a limit the button stays focusable (see `Counter`), so style
  // `aria-disabled` the same way as `disabled`.
  'aria-disabled:cursor-not-allowed aria-disabled:opacity-40',
  'aria-disabled:hover:bg-transparent aria-disabled:pressed:bg-transparent',
].join(' ');

/**
 * Counter — a value with a − and a + round it, in a pill: the tempo, an
 * octave, how many seats. Each press moves one `step`; the buttons go
 * inactive at `minValue` and `maxValue`. `formatValue` writes the value
 * the way it reads ("110 bpm", "+1"), since the value is shown, not typed.
 *
 * Reach for `NumberField` when the user should be able to type the number
 * or the range is wide; a counter is for a handful of steps that are
 * nudged rather than entered.
 *
 * @example
 * ```tsx
 * <Counter
 *   label="Tempo"
 *   value={bpm}
 *   onChange={setBpm}
 *   minValue={40}
 *   maxValue={200}
 *   step={10}
 *   formatValue={(v) => `${v} bpm`}
 *   labels={{ decrement: 'Slower', increment: 'Faster' }}
 * />
 * ```
 *
 * @beta This component is experimental — prop shape may change before release.
 */
export function Counter({
  value: valueProp,
  defaultValue,
  name,
  onChange,
  minValue = Number.NEGATIVE_INFINITY,
  maxValue = Number.POSITIVE_INFINITY,
  step = 1,
  formatValue,
  label,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  'aria-describedby': ariaDescribedBy,
  labels,
  size = 'md',
  isDisabled = false,
  className,
  testId,
  ...rest
}: Readonly<CounterProps>) {
  const [inner, setInner] = useState(defaultValue ?? (Number.isFinite(minValue) ? minValue : 0));
  const value = valueProp ?? inner;
  const labelId = useId();

  const setValue = (next: number) => {
    const clamped = Math.min(maxValue, Math.max(minValue, next));
    if (valueProp === undefined) setInner(clamped);
    onChange?.(clamped);
  };

  // At a limit the button is `aria-disabled`, not `disabled`: disabling the
  // button that was just pressed would drop keyboard focus to the page.
  // `isDisabled` disables both for real.
  const canDecrement = value - step >= minValue;
  const canIncrement = value + step <= maxValue;
  const s = SIZE[size];

  return (
    <div
      {...rest}
      role="group"
      aria-label={label ? undefined : ariaLabel}
      aria-labelledby={label ? labelId : ariaLabelledBy}
      aria-describedby={ariaDescribedBy}
      // `testId` only when given, so a `data-testid` in `rest` is not overwritten.
      {...(testId === undefined ? {} : { 'data-testid': testId })}
      className={cn('inline-flex items-center gap-2.5', className)}
    >
      {label && (
        <span id={labelId} className={cn('font-semibold text-(--text)', s.label)}>
          {label}
        </span>
      )}
      <div
        className={cn(
          'inline-flex items-center gap-0.5 rounded-pill border border-border-1 bg-card p-0.75',
          isDisabled && 'opacity-60',
        )}
      >
        <AriaButton
          aria-label={labels?.decrement ?? 'Decrease'}
          isDisabled={isDisabled}
          aria-disabled={!isDisabled && !canDecrement ? true : undefined}
          onPress={() => canDecrement && setValue(value - step)}
          className={cn(BUTTON, s.button)}
          data-testid={testId ? `${testId}-decrement` : undefined}
        >
          <Minus className={s.icon} aria-hidden="true" />
        </AriaButton>
        <output
          aria-live="polite"
          className={cn('text-center font-semibold tabular-nums text-(--text)', s.value)}
        >
          {formatValue ? formatValue(value) : value}
        </output>
        <AriaButton
          aria-label={labels?.increment ?? 'Increase'}
          isDisabled={isDisabled}
          aria-disabled={!isDisabled && !canIncrement ? true : undefined}
          onPress={() => canIncrement && setValue(value + step)}
          className={cn(BUTTON, s.button)}
          data-testid={testId ? `${testId}-increment` : undefined}
        >
          <Plus className={s.icon} aria-hidden="true" />
        </AriaButton>
      </div>
      {name && <input type="hidden" name={name} value={value} disabled={isDisabled} />}
    </div>
  );
}
