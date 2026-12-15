// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

'use client';

import { cn } from '../../utils/cn';
import {
  Button,
  FieldError,
  Group,
  Input,
  NumberField as AriaNumberField,
  type NumberFieldProps as AriaNumberFieldProps,
  Text,
} from 'react-aria-components';

import { Minus, Plus } from '../../icons';
import { Label } from '../common/Label';

export type NumberFieldVariant = 'separated' | 'segmented';
export type NumberFieldSize = 'sm' | 'md' | 'lg';

export interface NumberFieldProps extends Omit<AriaNumberFieldProps, 'children' | 'className'> {
  label?: string;
  description?: string;
  errorMessage?: string;

  variant?: NumberFieldVariant;
  size?: NumberFieldSize;

  className?: string;
  /**
   * Also derives `<testId>-decrement`, `-input` and `-increment` for the
   * parts. `data-testid` lands on the root only.
   * @deprecated Use `data-testid`. Still honoured until the next major.
   */
  testId?: string;
}

const styles = {
  wrapper: 'flex flex-col',

  description: 'mt-1 text-sm text-(--text-muted)',
  error: 'mt-1 text-sm text-error-text',

  separatedGroup: 'flex items-center gap-2',
  separatedButton: [
    'flex items-center justify-center',
    'rounded-lg',
    'border border-border-1',
    'text-(--text-muted)',
    'hover:bg-card-hover',
    'focus:outline-hidden focus:ring-2 focus:ring-(--focus-ring)',
    'disabled:opacity-50 disabled:cursor-not-allowed',
    'transition-colors',
  ].join(' '),
  separatedInput: [
    'box-border w-16 text-center',
    'rounded-lg',
    'border border-border-1',
    'text-(--text)',
    'focus:outline-hidden focus:ring-2 focus:ring-(--focus-ring)',
    'disabled:opacity-50 disabled:cursor-not-allowed',
  ].join(' '),

  segmentedGroup: [
    'inline-flex items-stretch',
    'overflow-hidden rounded-lg',
    'border border-border-1',
  ].join(' '),
  segmentedButton: [
    'flex items-center justify-center',
    'bg-transparent',
    'text-(--text-muted)',
    'hover:bg-card-hover',
    'focus:outline-hidden focus:ring-2 focus:ring-(--focus-ring)',
    'disabled:opacity-50 disabled:cursor-not-allowed',
    'transition-colors',
  ].join(' '),
  segmentedInput: [
    'box-border w-16 text-center',
    'border-x border-border-1',
    'text-(--text)',
    'font-semibold',
    'focus:outline-hidden',
  ].join(' '),
} as const;

const sizeConfig = {
  sm: {
    separatedButton: 'h-8 w-8',
    separatedInput: 'h-8 text-sm',
    segmentedButton: 'h-8 w-10',
    segmentedInput: 'h-8 w-12 text-sm',
    icon: 'h-4 w-4',
  },
  md: {
    separatedButton: 'h-9 w-9',
    separatedInput: 'h-9 text-sm',
    segmentedButton: 'h-9 w-11',
    segmentedInput: 'h-9 w-14 text-sm',
    icon: 'h-5 w-5',
  },
  lg: {
    separatedButton: 'h-10 w-10',
    separatedInput: 'h-10 text-base',
    segmentedButton: 'h-10 w-12',
    segmentedInput: 'h-10 w-16 text-base',
    icon: 'h-5 w-5',
  },
} as const;

/**
 * NumberField wrapper built on React Aria Components.
 *
 * API is aligned with React Aria's NumberField where possible (e.g. `minValue`, `maxValue`, `step`,
 * `formatOptions`, `value`/`defaultValue`, `onChange`, `decrementAriaLabel`, `incrementAriaLabel`).
 */
export function NumberField({
  label,
  description,
  errorMessage,
  variant = 'separated',
  size = 'sm',
  className,
  testId,
  ...props
}: Readonly<NumberFieldProps>) {
  const groupClassName = variant === 'segmented' ? styles.segmentedGroup : styles.separatedGroup;
  const buttonClassName = variant === 'segmented' ? styles.segmentedButton : styles.separatedButton;
  const inputClassName = variant === 'segmented' ? styles.segmentedInput : styles.separatedInput;

  return (
    <AriaNumberField
      {...props}
      // `testId` only when given, so a `data-testid` in `props` is not overwritten.
      {...(testId === undefined ? {} : { 'data-testid': testId })}
      className={cn(styles.wrapper, className)}
    >
      {label && <Label>{label}</Label>}

      <Group className={groupClassName}>
        <Button
          slot="decrement"
          className={cn(
            buttonClassName,
            variant === 'segmented'
              ? sizeConfig[size].segmentedButton
              : sizeConfig[size].separatedButton,
          )}
          data-testid={testId ? `${testId}-decrement` : undefined}
        >
          <Minus className={sizeConfig[size].icon} aria-hidden="true" />
        </Button>

        <Input
          className={cn(
            inputClassName,
            variant === 'segmented'
              ? sizeConfig[size].segmentedInput
              : sizeConfig[size].separatedInput,
          )}
          data-testid={testId ? `${testId}-input` : undefined}
        />

        <Button
          slot="increment"
          className={cn(
            buttonClassName,
            variant === 'segmented'
              ? sizeConfig[size].segmentedButton
              : sizeConfig[size].separatedButton,
          )}
          data-testid={testId ? `${testId}-increment` : undefined}
        >
          <Plus className={sizeConfig[size].icon} aria-hidden="true" />
        </Button>
      </Group>

      {description && (
        <Text slot="description" className={styles.description}>
          {description}
        </Text>
      )}

      {errorMessage && <FieldError className={styles.error}>{errorMessage}</FieldError>}
    </AriaNumberField>
  );
}
