// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

'use client';

import type React from 'react';
import { useEffect, useId, useRef, useState } from 'react';
import { smsSegments, type SmsSegments } from '@eventuras/ratio-ui-core/sms';

import { Label } from '../common/Label';
import { InputDescription } from '../common/InputDescription';
import { InputError } from '../common/InputError';
import { mergeDescribedBy } from '../common/mergeDescribedBy';
import { formStyles } from '../styles/formStyles';
import { cn } from '../../utils/cn';

/** Built-in text of `SmsField`. Each entry falls back to English. */
export interface SmsFieldLabels {
  /** The visible counter. @default ({ characters, segments }) => `${characters} characters · ${segments} SMS` */
  count?: (info: SmsSegments) => string;
  /** Announced to screen readers when the number of messages changes. @default ({ segments }) => `${segments} SMS` */
  segments?: (info: SmsSegments) => string;
  /** Warning once the text needs more than `maxSegments`. @default (info, max) => `Longer than ${max} SMS` */
  overLimit?: (info: SmsSegments, maxSegments: number) => string;
}

const defaultLabels: Required<SmsFieldLabels> = {
  count: ({ characters, segments }) => `${characters} characters · ${segments} SMS`,
  segments: ({ segments }) => `${segments} SMS`,
  overLimit: (_info, max) => `Longer than ${max} SMS`,
};

type TextareaAttributes = Omit<
  React.TextareaHTMLAttributes<HTMLTextAreaElement>,
  'value' | 'defaultValue' | 'children'
>;

/** Other HTML attributes (`id`, `name`, `required`, `data-*`, event handlers) reach the `<textarea>`. */
export interface SmsFieldProps extends TextareaAttributes {
  /** Visible label. Without one, pass `aria-label`. */
  label?: string;
  /** Help text between the label and the field. */
  description?: string;
  /** Controlled text. */
  value?: string;
  /** Uncontrolled start text. */
  defaultValue?: string;
  /**
   * Warn when the text needs more messages than this. The field still
   * accepts the text; it is the app's call whether to send it.
   */
  maxSegments?: number;
  /** The error text, shown below the field. A message implies `isInvalid`. */
  errorMessage?: string;
  /** Mark the field invalid without a message. */
  isInvalid?: boolean;
  /** Visible rows. @default 4 */
  rows?: number;
  /** Built-in text. Each entry falls back to English. */
  labels?: SmsFieldLabels;
  /** Wrapper classes. `className` styles the `<textarea>`. */
  wrapperClassName?: string;
  ref?: React.Ref<HTMLTextAreaElement>;
}

/**
 * A text field for an SMS: a labelled `<textarea>` with a live count of
 * characters and messages, from `smsSegments` in
 * `@eventuras/ratio-ui-core/sms`. Past `maxSegments` the counter turns into
 * a warning.
 *
 * The counter describes the field (`aria-describedby`); a polite live
 * region announces the number of messages when it changes, not every
 * keystroke.
 *
 * @beta
 */
export function SmsField({
  id: providedId,
  name,
  label,
  description,
  value,
  defaultValue,
  onChange,
  maxSegments,
  errorMessage,
  isInvalid,
  rows = 4,
  labels,
  className,
  wrapperClassName,
  disabled,
  'aria-describedby': ariaDescribedBy,
  ref,
  ...rest
}: SmsFieldProps) {
  const generatedId = useId();
  const id = providedId ?? generatedId;
  const [uncontrolled, setUncontrolled] = useState(defaultValue ?? '');
  const isControlled = value !== undefined;
  const text = isControlled ? value : uncontrolled;
  const textarea = useRef<HTMLTextAreaElement | null>(null);

  // A form reset (React 19 resets a form after its action) puts the
  // textarea back to `defaultValue`; the count follows.
  useEffect(() => {
    const form = textarea.current?.form;
    if (!form || isControlled) return;
    const onReset = () => setUncontrolled(defaultValue ?? '');
    form.addEventListener('reset', onReset);
    return () => form.removeEventListener('reset', onReset);
  }, [isControlled, defaultValue]);

  const setRefs = (node: HTMLTextAreaElement | null) => {
    textarea.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) ref.current = node;
  };

  const strings = { ...defaultLabels, ...labels };
  const info = smsSegments(text);
  const isOverLimit = maxSegments !== undefined && info.segments > maxSegments;
  const warning = isOverLimit ? strings.overLimit(info, maxSegments) : undefined;

  const hasError = Boolean(isInvalid || errorMessage);
  const descriptionId = description ? `${id}-description` : undefined;
  const countId = `${id}-count`;
  const errorId = errorMessage ? `${id}-error` : undefined;

  return (
    <div className={cn(formStyles.inputWrapper, wrapperClassName)}>
      {label && <Label htmlFor={id}>{label}</Label>}
      {description && <InputDescription id={descriptionId}>{description}</InputDescription>}
      <textarea
        ref={setRefs}
        id={id}
        name={name}
        rows={rows}
        disabled={disabled}
        value={text}
        onChange={(event) => {
          if (!isControlled) setUncontrolled(event.target.value);
          onChange?.(event);
        }}
        aria-describedby={mergeDescribedBy(ariaDescribedBy, descriptionId, countId, errorId)}
        aria-invalid={hasError ? true : undefined}
        className={cn(
          formStyles.defaultInputStyle,
          formStyles.textarea,
          hasError && formStyles.inputErrorGlow,
          hasError && 'border-(length:--input-border-width)',
          disabled && 'cursor-not-allowed',
          className,
        )}
        {...rest}
      />
      {/* Read through aria-describedby; the live region below speaks for it. */}
      <p
        id={countId}
        aria-hidden="true"
        data-over-limit={isOverLimit || undefined}
        className={cn('mt-1 text-sm', isOverLimit ? 'text-warning-text' : 'text-(--text-muted)')}
      >
        {strings.count(info)}
        {warning && ` · ${warning}`}
      </p>
      <output htmlFor={id} aria-live="polite" className="sr-only">
        {strings.segments(info)}
        {warning && `. ${warning}`}
      </output>
      {errorMessage && <InputError id={errorId} message={errorMessage} />}
    </div>
  );
}

SmsField.displayName = 'SmsField';
