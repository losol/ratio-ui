// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

'use client';

import type { InputHTMLAttributes } from 'react';

export interface RadioGroupInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'type'> {
  /** Called with the input's value when it is picked, unless `disabled`. */
  onChange: (value: string) => void;
}

/**
 * The one client part of `RadioGroup`: the native radio and its change
 * handler. The group itself stays a server component, so it renders from a
 * React Server Component when `onChange` is a server function.
 */
export function RadioGroupInput({ onChange, disabled, ...rest }: Readonly<RadioGroupInputProps>) {
  return (
    <input
      type="radio"
      {...rest}
      onChange={(e) => !disabled && onChange(e.target.value)}
      disabled={disabled}
    />
  );
}
