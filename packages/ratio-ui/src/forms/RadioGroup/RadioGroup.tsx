// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { useId } from 'react';
import { labelClassName } from '../common/labelClassName';
import { RadioGroupInput } from './RadioGroup.client';

export interface RadioOption<T extends string = string> {
  value: T;
  label: string;
  description?: string;
  price?: string;
  disabled?: boolean;
}

export interface RadioGroupProps<T extends string = string> {
  /** Unique name for the radio group */
  name: string;
  /** Currently selected value */
  value: T;
  /** Callback when selection changes */
  onChange: (value: T) => void;
  /** Array of radio options */
  options: RadioOption<T>[];
  /** Optional label for the group */
  label?: string;
  /** Optional error message */
  error?: string;
  /** Custom class name */
  className?: string;
  /** Disable all options */
  disabled?: boolean;
}

/**
 * RadioGroup component for selecting a single option from a list
 *
 * @example
 * ```tsx
 * <RadioGroup
 *   name="shipping"
 *   value={selectedShipping}
 *   onChange={setSelectedShipping}
 *   options={[
 *     { value: 'standard', label: 'Standard Shipping', price: '59 kr' },
 *     { value: 'express', label: 'Express Shipping', price: '99 kr' },
 *     { value: 'pickup', label: 'Store Pickup', price: 'Free' },
 *   ]}
 * />
 * ```
 */
export function RadioGroup<T extends string = string>({
  name,
  value,
  onChange,
  options,
  label,
  error,
  className = '',
  disabled = false,
}: Readonly<RadioGroupProps<T>>) {
  // Ids tie the group to its label and error, and each radio to its own
  // description and price, so they are read as descriptions, not names.
  const baseId = useId();
  const labelId = `${baseId}-label`;
  const errorId = `${baseId}-error`;

  return (
    <div
      className={className}
      role="radiogroup"
      aria-labelledby={label ? labelId : undefined}
      aria-describedby={error ? errorId : undefined}
      aria-invalid={error ? true : undefined}
    >
      {label && (
        // biome-ignore lint/a11y/noLabelWithoutControl: needs a decision: this <label> names the radiogroup through aria-labelledby and labels no control; a <span>, or a fieldset and legend, would be the matching element
        <label id={labelId} className={`${labelClassName} [--label-gap:0.75rem]`}>
          {label}
        </label>
      )}

      <div className="space-y-3">
        {options.map((option, index) => {
          const isSelected = value === option.value;
          const isDisabled = disabled || option.disabled;
          const optionId = `${baseId}-option-${index}`;
          const describedBy = [
            option.description && `${optionId}-description`,
            option.price && `${optionId}-price`,
          ].filter(Boolean).join(' ');

          return (
            // biome-ignore lint/a11y/noLabelWithoutControl: wraps RadioGroupInput, which renders the <input type="radio">
            <label
              key={option.value}
              // The box's frame and corner come from the --choice-* tokens
              // (tokens/choice.css), shared with ToggleButton's tile.
              className={`flex items-center justify-between p-4 rounded-(--choice-radius) border-(length:--choice-border-width) cursor-pointer transition-colors ${
                isSelected
                  ? 'border-(--primary) bg-(--primary) text-(--text-on-primary)'
                  : 'border-(--choice-border-color) hover:border-(--choice-border-color-hover) hover:bg-card-hover'
              } ${
                isDisabled ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              <div className="flex-1 flex items-start gap-3">
                <RadioGroupInput
                  name={name}
                  value={option.value}
                  checked={isSelected}
                  onChange={onChange as (value: string) => void}
                  disabled={isDisabled}
                  aria-labelledby={`${optionId}-label`}
                  aria-describedby={describedBy || undefined}
                  className="mt-0.5 h-4 w-4 text-(--primary) focus:ring-2 focus:ring-(--focus-ring)"
                />
                <div className="flex-1">
                  <span
                    id={`${optionId}-label`}
                    className={`block text-sm font-medium ${
                      isSelected ? 'text-(--text-on-primary)' : 'text-(--text)'
                    }`}
                  >
                    {option.label}
                  </span>
                  {option.description && (
                    <span
                      id={`${optionId}-description`}
                      className={`block text-xs mt-1 ${
                        isSelected
                          ? 'text-(--text-on-primary) opacity-80'
                          : 'text-(--text-subtle)'
                      }`}
                    >
                      {option.description}
                    </span>
                  )}
                </div>
              </div>

              {option.price && (
                <span
                  id={`${optionId}-price`}
                  className={`text-sm font-semibold ml-3 ${
                    isSelected ? 'text-(--text-on-primary)' : 'text-(--text)'
                  }`}
                >
                  {option.price}
                </span>
              )}
            </label>
          );
        })}
      </div>

      {error && (
        <p id={errorId} className="mt-2 text-sm text-error-text">{error}</p>
      )}
    </div>
  );
}
