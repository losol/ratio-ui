'use client';

import type React from 'react';
import { useEffect, useId, useRef, useState } from 'react';
import { Tabs } from '@eventuras/ratio-ui/core/Tabs';
import { Label, formStyles } from '@eventuras/ratio-ui/forms';
import { cn } from '@eventuras/ratio-ui/utils';
import { MarkdownContent, type MarkdownContentProps } from './MarkdownContent';

/** Built-in text of `MarkdownField`. Each entry falls back to English. */
export interface MarkdownFieldLabels {
  /** The tab with the textarea. @default 'Write' */
  write?: string;
  /** The tab with the rendered markdown. @default 'Preview' */
  preview?: string;
  /** Shown in the preview while the text is empty. @default 'Nothing to preview.' */
  emptyPreview?: string;
}

const defaultLabels: Required<MarkdownFieldLabels> = {
  write: 'Write',
  preview: 'Preview',
  emptyPreview: 'Nothing to preview.',
};

type TextareaAttributes = Omit<
  React.TextareaHTMLAttributes<HTMLTextAreaElement>,
  'value' | 'defaultValue' | 'children'
>;

/** Other HTML attributes (`id`, `name`, `required`, `minLength`, `data-*`, event handlers) reach the `<textarea>`. */
export interface MarkdownFieldProps extends TextareaAttributes {
  /** Visible label of the field. Without one, pass `aria-label`. */
  label?: string;
  /** Help text between the label and the tabs. */
  description?: string;
  /** Controlled markdown. */
  value?: string;
  /** Uncontrolled start markdown. */
  defaultValue?: string;
  /** The error text, shown below the field. A message implies `isInvalid`. */
  errorMessage?: string;
  /** Mark the field invalid without a message. */
  isInvalid?: boolean;
  /** Visible rows of the textarea. @default 8 */
  rows?: number;
  /** Options for the preview's `MarkdownContent`: `allowExternalLinks`, `customComponents`, … */
  previewProps?: Omit<MarkdownContentProps, 'markdown'>;
  /** Built-in text. Each entry falls back to English. */
  labels?: MarkdownFieldLabels;
  /** Wrapper classes. `className` styles the `<textarea>`. */
  wrapperClassName?: string;
  ref?: React.Ref<HTMLTextAreaElement>;
}

type Tab = 'write' | 'preview';

/**
 * A markdown field with two tabs: write in a labelled `<textarea>`, and
 * preview the text rendered by `MarkdownContent`.
 *
 * The value submits under `name` from either tab. Native validation
 * (`required`, `minLength`) runs on the textarea, so it applies while the
 * write tab is open; validate on the server as well.
 *
 * @beta
 */
export function MarkdownField({
  id: providedId,
  name,
  label,
  description,
  value,
  defaultValue,
  onChange,
  errorMessage,
  isInvalid,
  rows = 8,
  previewProps,
  labels,
  className,
  wrapperClassName,
  disabled,
  'aria-describedby': ariaDescribedBy,
  ref,
  ...rest
}: MarkdownFieldProps) {
  const generatedId = useId();
  const id = providedId ?? generatedId;
  const [tab, setTab] = useState<Tab>('write');
  const [uncontrolled, setUncontrolled] = useState(defaultValue ?? '');
  const isControlled = value !== undefined;
  const text = isControlled ? value : uncontrolled;
  const root = useRef<HTMLDivElement | null>(null);
  const strings = { ...defaultLabels, ...labels };

  // React 19 resets a form after its action: go back to `defaultValue`.
  useEffect(() => {
    const form = root.current?.closest('form');
    if (!form || isControlled) return;
    const onReset = () => setUncontrolled(defaultValue ?? '');
    form.addEventListener('reset', onReset);
    return () => form.removeEventListener('reset', onReset);
  }, [isControlled, defaultValue]);

  const hasError = Boolean(isInvalid || errorMessage);
  const labelId = label ? `${id}-label` : undefined;
  const descriptionId = description ? `${id}-description` : undefined;
  const errorId = errorMessage ? `${id}-error` : undefined;

  return (
    <div
      ref={root}
      role="group"
      aria-labelledby={labelId}
      className={cn(formStyles.inputWrapper, wrapperClassName)}
    >
      {label && (
        <Label id={labelId} htmlFor={id}>
          {label}
        </Label>
      )}
      {description && (
        <p id={descriptionId} className="block mb-2">
          {description}
        </p>
      )}
      <Tabs size="sm" selectedKey={tab} onSelectionChange={(key) => setTab(key as Tab)}>
        <Tabs.Item id="write" title={strings.write}>
          <textarea
            ref={ref}
            id={id}
            name={name}
            rows={rows}
            disabled={disabled}
            value={text}
            onChange={(event) => {
              if (!isControlled) setUncontrolled(event.target.value);
              onChange?.(event);
            }}
            aria-describedby={mergeIds(ariaDescribedBy, descriptionId, errorId)}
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
        </Tabs.Item>
        <Tabs.Item id="preview" title={strings.preview}>
          {/* The textarea is unmounted here; this keeps the text in the form. */}
          {name && !disabled && <input type="hidden" name={name} value={text} />}
          <div className="p-4 rounded-(--input-radius) border-(length:--input-border-width) border-(--input-border-color)">
            {text.trim() ? (
              <MarkdownContent {...previewProps} markdown={text} />
            ) : (
              <p className="text-(--text-muted)">{strings.emptyPreview}</p>
            )}
          </div>
        </Tabs.Item>
      </Tabs>
      {errorMessage && (
        <p id={errorId} role="alert" className="text-error-text">
          {errorMessage}
        </p>
      )}
    </div>
  );
}

MarkdownField.displayName = 'MarkdownField';

function mergeIds(...ids: (string | undefined)[]): string | undefined {
  return (
    [...new Set(ids.flatMap((v) => v?.split(/\s+/).filter(Boolean) ?? []))].join(' ') || undefined
  );
}
