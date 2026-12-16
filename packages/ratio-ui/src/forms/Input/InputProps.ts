// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import type { InputHTMLAttributes } from 'react';

/**
 * Standard HTML input types.
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#input_types
 */
export type ValidInputTypes =
  | 'button'
  | 'checkbox'
  | 'color'
  | 'date'
  | 'datetime-local'
  | 'email'
  | 'file'
  | 'hidden'
  | 'image'
  | 'month'
  | 'number'
  | 'password'
  | 'radio'
  | 'range'
  | 'reset'
  | 'search'
  | 'submit'
  | 'tel'
  | 'text'
  | 'time'
  | 'url'
  | 'week';

/** The element an input-family field may render — `<textarea>` when `multiline`. */
export type InputLikeElement = HTMLInputElement | HTMLTextAreaElement;

/**
 * Field errors keyed by input name.
 *
 * Structural on purpose rather than importing react-hook-form's `FieldErrors`
 * — a design system must not depend on a form library. It is also loose on
 * purpose: in RHF a `FieldError.message` is *optional*, fields without an
 * error are absent or `undefined`, and nested or array fields produce objects
 * carrying no `message` at all. Anything narrower rejects `formState.errors`
 * straight out of `useForm()`, which is how consumers actually write it.
 *
 * `InputProps.types.test.ts` asserts that against the real RHF types, so this
 * compatibility cannot silently drift again.
 */
export type FieldErrorMap = Record<string, { message?: string } | undefined>;

/**
 * Base props for primitive inputs. Instantiated with `InputLikeElement` so
 * event handlers accept events from either element `TextField` may render.
 */
export interface InputProps extends InputHTMLAttributes<InputLikeElement> {
  /** Used for form submission and `errors` lookup. */
  name: string;
  type?: ValidInputTypes;
  /** @deprecated Use `data-testid`. Still honoured until the next major. */
  testId?: string;
  /** @deprecated Will be removed in the next major — declare real props instead. */
  // biome-ignore lint/suspicious/noExplicitAny: intentional until v3, which removes this deprecated catch-all
  [x: string]: any;
}

/** Props for composite form fields with label, description, and error handling. */
export interface InputFieldProps extends InputProps {
  label?: string;
  description?: string;
  /**
   * The error text, shown below the field. A message implies `isInvalid`.
   * Pass `state.errors?.email` (`useActionState`) or
   * `formState.errors.email?.message` (react-hook-form).
   */
  errorMessage?: string;
  /** Mark the field invalid without a message (`aria-invalid` and error styling). */
  isInvalid?: boolean;
  /**
   * Keyed by input name. Takes `formState.errors` from react-hook-form as-is.
   * @deprecated Use `errorMessage` (and `isInvalid`). Still honoured until the next major.
   */
  errors?: FieldErrorMap;
  /** Drop the bottom margin the wrapper puts between stacked fields. */
  noMargin?: boolean;
  /** Render without the wrapping `<div>` (and its margin). */
  noWrapper?: boolean;
}
