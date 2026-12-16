// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

'use client';

import type React from 'react';
import {
  Button,
  ListBox,
  ListBoxItem,
  Popover,
  Select as AriaSelect,
  FieldError,
  type SelectProps as AriaSelectProps,
  SelectValue,
} from 'react-aria-components';
import { Check, ChevronDown } from '../../icons';
import { cn } from '../../utils/cn';
import { Label } from '../common/Label';

export type SelectSize = 'sm' | 'md' | 'lg';

export interface SelectOption {
  value: string;
  label: string;
  /** Disable just this option. */
  disabled?: boolean;
}

export interface SelectOwnProps {
  /** The options, in display order. */
  options: SelectOption[];
  /** Visible label above the trigger. */
  label?: string;
  /** Text shown while nothing is selected. */
  placeholder?: string;
  /** Size — same `sm | md | lg` scale as Button. @default 'md' */
  size?: SelectSize;

  // — React Aria selection model (`value` / `defaultValue` / `onChange`) —
  /** Controlled selected value (`null` clears it). */
  value?: string | null;
  /** Uncontrolled initial value. */
  defaultValue?: string;
  /** Fires with the newly selected value, or `null` when the selection is cleared. */
  onChange?: (value: string | null) => void;
  /** Disable the whole control. */
  isDisabled?: boolean;
  /** Mark the field required. */
  isRequired?: boolean;
  /** Mark the field invalid (red border + `aria-invalid`). */
  isInvalid?: boolean;
  /** The error text, shown below the trigger. A message implies `isInvalid`. */
  errorMessage?: string;
  /** Name for native form submission (renders a hidden `<select>`). */
  name?: string;

  onBlur?: (e: React.FocusEvent) => void;
  onFocus?: (e: React.FocusEvent) => void;
  onFocusChange?: (isFocused: boolean) => void;

  // — Deprecated props, kept working for a smooth migration —
  /**
   * @deprecated Use `value`. React Aria deprecated `selectedKey` on `Select`
   * in favour of `value`. If both are passed, `selectedKey` wins.
   */
  selectedKey?: string | null;
  /**
   * @deprecated Use `defaultValue`. React Aria deprecated
   * `defaultSelectedKey` on `Select` in favour of `defaultValue`. If both are
   * passed, `defaultSelectedKey` wins.
   */
  defaultSelectedKey?: string;
  /**
   * @deprecated Use `onChange`, which takes the same `(value: string | null)`
   * argument. React Aria deprecated `onSelectionChange` on `Select` in favour
   * of `onChange`. If both are passed, both fire.
   */
  onSelectionChange?: (value: string | null) => void;
  /** @deprecated Use `isDisabled`. */
  disabled?: boolean;
  /** @deprecated Use `isRequired`. */
  required?: boolean;

  /**
   * Extra classes for the wrapper, merged on top of the default layout (a
   * later class wins a conflict, e.g. `w-48` over the default `w-full`).
   */
  className?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  /** The element that describes the select: a `Setting`'s description. */
  'aria-describedby'?: string;
  /**
   * Goes on the trigger button, not the wrapper `data-testid` lands on.
   * @deprecated Use `data-testid`. Still honoured until the next major.
   */
  testId?: string;
}

/**
 * Other React Aria `Select` props and HTML attributes (`data-*`, `autoFocus`,
 * `isOpen`, `onOpenChange`, …) reach the wrapper that `Select` renders, less
 * the ones it defines itself. Its `id` lands on the trigger button, where React
 * Aria puts it.
 */
export type SelectProps = Omit<
  AriaSelectProps<object>,
  keyof SelectOwnProps | 'children' | 'className' | 'style'
> &
  SelectOwnProps;

/** Per-size trigger / icon / option metrics. */
const SIZE: Record<SelectSize, { trigger: string; icon: string; item: string }> = {
  sm: {
    trigger: 'px-2 py-1 text-xs rounded-md',
    icon: 'h-3.5 w-3.5',
    item: 'px-2 py-1 text-xs rounded',
  },
  md: {
    trigger: 'px-2.5 py-1.5 text-sm rounded-lg',
    icon: 'h-4 w-4',
    item: 'px-2 py-1.5 text-sm rounded-md',
  },
  lg: {
    trigger: 'px-3 py-2 text-base rounded-lg',
    icon: 'h-5 w-5',
    item: 'px-2.5 py-2 text-base rounded-md',
  },
};

const styles = {
  wrapper: 'flex flex-col w-full',
  trigger:
    'w-full flex items-center justify-between gap-2 bg-card border text-(--text) transition-colors ' +
    'hover:border-(--primary) ' +
    'focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-(--focus-ring) ' +
    'disabled:opacity-70 disabled:cursor-not-allowed',
  error: 'mt-1 text-sm text-error-text',
  value: 'flex-1 truncate text-left text-(--text)',
  // Muted (not subtle): a subtle placeholder dimmed further by the disabled
  // opacity was nearly invisible on dark surfaces. Still reads as a hint —
  // muted + italic, below the selected value's `--text`.
  placeholder: 'text-(--text-muted) italic',
  popover:
    'min-w-(--trigger-width) mt-1 rounded-lg bg-card border border-border-1 shadow-(--popover-shadow) overflow-hidden',
  listBox: 'max-h-60 overflow-auto p-1',
  itemBase:
    'flex items-center justify-between gap-2 cursor-pointer select-none text-(--text) outline-none focus-visible:outline-hidden transition-colors',
};

/**
 * Select — an accessible dropdown built on React Aria's `Select`, with a
 * token-driven, `sm | md | lg` skin. Single selection, controlled or
 * uncontrolled, mirroring RAC's selection API.
 *
 * @example
 * <Select
 *   label="Discipline"
 *   options={[
 *     { value: 'logic', label: 'Logic' },
 *     { value: 'ethics', label: 'Ethics' },
 *   ]}
 *   defaultValue="logic"
 *   onChange={(value) => setField(value)}
 * />
 */
export const Select: React.FC<SelectProps> = ({
  options,
  label,
  placeholder = 'Select…',
  size = 'md',
  value,
  defaultValue,
  onChange,
  isDisabled,
  isRequired,
  isInvalid: isInvalidProp,
  errorMessage,
  name,
  onBlur,
  onFocus,
  onFocusChange,
  selectedKey,
  defaultSelectedKey,
  onSelectionChange,
  disabled,
  required,
  className,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  'aria-describedby': ariaDescribedBy,
  testId,
  ...rest
}) => {
  // Selection precedence, unchanged from 2.x: the deprecated `selectedKey`
  // wins over `value` when both are passed (it did when `value` was the
  // deprecated name), and `defaultSelectedKey` over `defaultValue`. Either
  // controlled prop makes the select controlled; otherwise it runs
  // uncontrolled from the default. React Aria gets its current `value` /
  // `defaultValue` / `onChange`, not the deprecated `selectedKey` family.
  const controlledValue = selectedKey !== undefined ? selectedKey : value;
  const selectionProps =
    controlledValue !== undefined
      ? { value: controlledValue }
      : { defaultValue: defaultSelectedKey ?? defaultValue };

  const isInvalid = isInvalidProp || Boolean(errorMessage) || undefined;

  return (
    <AriaSelect
      {...rest}
      className={cn(styles.wrapper, className)}
      {...selectionProps}
      // Forward a cleared selection as `null`, never the literal string
      // `'null'`, to both the current and the deprecated handler.
      onChange={(key) => {
        const next = key == null ? null : String(key);
        onChange?.(next);
        onSelectionChange?.(next);
      }}
      onBlur={onBlur}
      onFocus={onFocus}
      onFocusChange={onFocusChange}
      isDisabled={isDisabled ?? disabled}
      isRequired={isRequired ?? required}
      isInvalid={isInvalid}
      name={name}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      aria-describedby={ariaDescribedBy}
    >
      {label && <Label>{label}</Label>}
      <Button
        // `testId` stays on the trigger, where it always was. Only when given.
        {...(testId === undefined ? {} : { 'data-testid': testId })}
        className={cn(
          styles.trigger,
          SIZE[size].trigger,
          isInvalid ? 'border-error hover:border-error' : 'border-border-1',
        )}
      >
        <SelectValue className={styles.value}>
          {({ selectedText }) => (
            <span className={selectedText ? '' : styles.placeholder}>
              {selectedText || placeholder}
            </span>
          )}
        </SelectValue>
        <ChevronDown
          className={cn(SIZE[size].icon, 'shrink-0 text-(--text-subtle)')}
          aria-hidden="true"
        />
      </Button>
      <Popover className={styles.popover}>
        <ListBox className={styles.listBox}>
          {options.map((option) => (
            <ListBoxItem
              key={option.value}
              id={option.value}
              textValue={option.label}
              isDisabled={option.disabled}
              className={({ isFocused, isDisabled: itemDisabled }) =>
                cn(
                  styles.itemBase,
                  SIZE[size].item,
                  !itemDisabled && 'hover:bg-card-hover',
                  isFocused && 'bg-card-hover',
                  // Muted colour rather than opacity — a 50%-dimmed row was too
                  // faint on dark surfaces. Still clearly non-interactive.
                  itemDisabled && 'text-(--text-muted) cursor-not-allowed',
                )
              }
            >
              {({ isSelected }) => (
                <>
                  <span className={cn('truncate', isSelected && 'font-medium')}>
                    {option.label}
                  </span>
                  {isSelected && (
                    <Check
                      className={cn(SIZE[size].icon, 'shrink-0 text-(--primary)')}
                      aria-hidden="true"
                    />
                  )}
                </>
              )}
            </ListBoxItem>
          ))}
        </ListBox>
      </Popover>
      {errorMessage && <FieldError className={styles.error}>{errorMessage}</FieldError>}
    </AriaSelect>
  );
};
