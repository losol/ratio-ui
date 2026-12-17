// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

'use client';

import React, { useMemo, useState, useCallback } from 'react';
import {
  ComboBox,
  Input as ComboBoxInput,
  ListBox,
  ListBoxItem,
  Button as ComboBoxButton,
  Popover,
} from 'react-aria-components';
import { cn } from '../../utils/cn';
import { Input } from './Input';
import { formStyles, textStyles, componentStyles } from '../styles/formStyles';
import { Label } from '../common/Label';
import { InputDescription } from '../common/InputDescription';
import { InputError } from '../common/InputError';
import { mergeDescribedBy } from '../common/mergeDescribedBy';
import type { FieldErrorMap } from './InputProps';
import { COUNTRY_CODES } from './PhoneInputCountryCodes';

/** See PhoneInputProps.countries */
export interface CountryCode {
  /** Country display name, e.g. "Norway" */
  name: string;
  /** Calling code, unique key, e.g. "+47" */
  code: string;
  /** Flag emoji */
  flag: string;
}

/** See PhoneInputProps.onChange */
export interface PhoneInputChange {
  /** Full E.164-like number, e.g. "+4712345678" */
  fullNumber: string;
  /** National part only */
  localNumber: string;
  /** Selected country (or null) */
  country: CountryCode | null;
}

/**
 * HTML attributes `PhoneInput` passes to the phone number `<input>`, less the
 * ones it defines itself.
 */
type PhoneInputHTMLAttributes = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  | 'children'
  | 'name'
  | 'id'
  | 'value'
  | 'defaultValue'
  | 'onChange'
  | 'onBlur'
  | 'disabled'
  | 'type'
  | 'inputMode'
  | 'pattern'
  | 'placeholder'
>;

/**
 * Phone input with RAC ComboBox country selector.
 *
 * Other HTML attributes (`data-*`, `aria-*`, `className`, event handlers) reach
 * the phone number `<input>`, where `id` already lands. The field's wrapper
 * `<div>` takes none. A hidden `<input>` submits the full international number
 * under `name`; the visible input has no name.
 */
export interface PhoneInputProps extends PhoneInputHTMLAttributes {
  /**
   * Form field name. The form submits the full international number under it
   * (`+4712345678`), not the national part.
   * @default 'phone'
   */
  name?: string;
  /** ID of the phone number input. Defaults to `name`. */
  id?: string;
  /** Additional elements describing the phone number input. */
  'aria-describedby'?: string;
  /** Visible label */
  label?: string;
  /** Help text */
  description?: string;
  /** Default calling code key (e.g. "+47") */
  defaultCode?: string;
  /** Custom country list (defaults to COUNTRY_CODES) */
  countries?: CountryCode[];
  /** Full international phone number (controlled) */
  value?: string;
  /** Full international phone number to start with (uncontrolled), e.g. `+4712345678`. */
  defaultValue?: string;
  /** The error text. Wins over `errors`; a message implies `isInvalid`. */
  errorMessage?: string;
  /** Mark the field invalid without a message. */
  isInvalid?: boolean;
  /**
   * Field errors map.
   * @deprecated Use `errorMessage` (and `isInvalid`). Still honoured until the next major.
   */
  errors?: FieldErrorMap;
  /** Disable inputs */
  disabled?: boolean;
  /** Change callback with parsed parts */
  onChange?: (value: PhoneInputChange) => void;
  /**
   * Test ID for the phone number input.
   * @deprecated Use `data-testid`. Still honoured until the next major.
   */
  testId?: string;
  /** Built-in text. Each entry falls back to English. */
  labels?: PhoneInputLabels;
}

/** A phone number that failed the length check, passed to `labels.invalidLength`. */
export interface PhoneLengthError {
  country: CountryCode;
  /** Digits entered. */
  length: number;
  min?: number;
  max?: number;
  exact?: number;
}

/** Built-in text of `PhoneInput`. Each entry falls back to English. */
export interface PhoneInputLabels {
  /** Name of the country code combobox. @default 'Select country code' */
  countryCode?: string;
  /** Placeholder of the country code combobox. @default 'Select country' */
  countryPlaceholder?: string;
  /** Placeholder of the number field. @default 'Enter phone number' */
  numberPlaceholder?: string;
  /** Error shown when the number has the wrong number of digits. */
  invalidLength?: (error: PhoneLengthError) => string;
  /** Shown when no country matches the typed filter. @default 'No countries found' */
  noCountries?: string;
}

// Basic phone validation rules
type LengthRule = { min?: number; max?: number; exact?: number };

const PHONE_VALIDATION_RULES: Record<string, LengthRule> = {
  '+47': { exact: 8 },
  '+46': { min: 7, max: 13 },
  '+45': { exact: 8 },
};
// Any other country: an E.164-ish plausibility range.
const GENERIC_RULE: LengthRule = { min: 6, max: 15 };

const COUNTRY_ADJECTIVE: Record<string, string> = {
  '+47': 'Norwegian',
  '+46': 'Swedish',
  '+45': 'Danish',
};

const defaultInvalidLength = ({ country, length, min, max, exact }: PhoneLengthError): string => {
  const adjective = COUNTRY_ADJECTIVE[country.code];
  if (adjective) {
    return exact !== undefined
      ? `${adjective} phone numbers must be exactly ${exact} digits`
      : `${adjective} phone numbers must be ${min} to ${max} digits`;
  }
  return min !== undefined && length < min
    ? `Phone number must be at least ${min} digits`
    : `Phone number must be at most ${max} digits`;
};

/**
 * Split a full number like `+4712345678` into its country and local part.
 * An empty value clears the number and keeps the current country.
 */
function parsePhoneValue(
  value: string | undefined,
  countries: CountryCode[],
  defaultCountry: CountryCode,
): { country?: CountryCode; localNumber: string } {
  if (!value) return { localNumber: '' };
  const matched = countries.find((c) => value.startsWith(c.code));
  return matched
    ? { country: matched, localNumber: value.slice(matched.code.length) }
    : { country: defaultCountry, localNumber: value.replace(/^\+/, '') };
}

// Memoized country item component to prevent unnecessary re-renders
const CountryItem = React.memo(
  ({ country, stableId }: { country: CountryCode; stableId: string }) => (
    <ListBoxItem
      key={stableId}
      id={stableId}
      textValue={`${country.flag} ${country.code} ${country.name}`}
      className={componentStyles.listBoxItem}
    >
      <span className="text-lg mr-2">{country.flag}</span>
      <span className={textStyles.listBoxItemPrimary}>{country.code}</span>
      <span className={`${textStyles.listBoxItemSecondary} ml-2`}>{country.name}</span>
    </ListBoxItem>
  ),
);

CountryItem.displayName = 'CountryItem';

export function PhoneInput({
  name = 'phone',
  id = name,
  'aria-describedby': ariaDescribedBy,
  label = 'Phone Number',
  description,
  defaultCode = '+47',
  countries = COUNTRY_CODES,
  value,
  defaultValue,
  errors,
  errorMessage: errorMessageProp,
  isInvalid,
  disabled,
  onChange,
  testId,
  labels,
  className,
  ...rest
}: PhoneInputProps) {
  // Memoize default country calculation
  const defaultCountry = useMemo(
    () =>
      countries.find((c) => c.code === defaultCode) ||
      countries[0] || { name: '', code: '', flag: '' },
    [countries, defaultCode],
  );

  const [country, setCountry] = useState<CountryCode>(
    () =>
      parsePhoneValue(value ?? defaultValue, countries, defaultCountry).country ?? defaultCountry,
  );
  const [localNumber, setLocalNumber] = useState(
    () => parsePhoneValue(value ?? defaultValue, countries, defaultCountry).localNumber,
  );
  const [comboInputValue, setComboInputValue] = useState(country.code);
  const [localError, setLocalError] = useState<string | null>(null);

  // Re-parse when the incoming value changes. Adjusting state during render
  // (instead of in an effect) avoids a second commit with stale state.
  const [parsedFrom, setParsedFrom] = useState({ value, countries, defaultCountry });
  if (
    parsedFrom.value !== value ||
    parsedFrom.countries !== countries ||
    parsedFrom.defaultCountry !== defaultCountry
  ) {
    setParsedFrom({ value, countries, defaultCountry });
    const parsed = parsePhoneValue(value, countries, defaultCountry);
    if (parsed.country) setCountry(parsed.country);
    setLocalNumber(parsed.localNumber);
  }

  // The combo box shows the chosen country's code whenever the country changes.
  const [shownCountry, setShownCountry] = useState(country);
  if (shownCountry !== country) {
    setShownCountry(country);
    setComboInputValue(country.code);
  }

  // Memoize emit change function
  const emitChange = useCallback(
    (selectedCountry: CountryCode | null, number: string) => {
      const fullNumber = selectedCountry ? `${selectedCountry.code}${number}` : number;
      onChange?.({
        fullNumber,
        localNumber: number,
        country: selectedCountry,
      });
    },
    [onChange],
  );

  // Change handlers
  const handleNumberChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const cleaned = e.target.value.replaceAll(/\D/g, '');
      setLocalNumber(cleaned);
      setLocalError(null);
      emitChange(country, cleaned);
    },
    [country, emitChange],
  );

  const handleNumberBlur = useCallback(() => {
    if (!localNumber) {
      setLocalError(null);
      return;
    }

    const rule = PHONE_VALIDATION_RULES[country.code] ?? GENERIC_RULE;
    const length = localNumber.length;
    const invalid =
      (rule.exact !== undefined && length !== rule.exact) ||
      (rule.min !== undefined && length < rule.min) ||
      (rule.max !== undefined && length > rule.max);

    const invalidLength = labels?.invalidLength ?? defaultInvalidLength;
    setLocalError(invalid ? invalidLength({ country, length, ...rule }) : null);
  }, [country, localNumber, labels?.invalidLength]);

  const handleCountryChange = useCallback(
    (key: React.Key | null) => {
      if (!key || key === 'no-results') {
        emitChange(null, localNumber);
        return;
      }
      // Parse stable ID format: "code:country_name"
      const keyStr = String(key);
      const [code, encodedName] = keyStr.split(':');
      const name = encodedName?.replaceAll('_', ' ');
      const selectedCountry = countries.find((c) => c.code === code && c.name === name) || null;

      if (selectedCountry) {
        setCountry(selectedCountry);
      }
      emitChange(selectedCountry, localNumber);
    },
    [countries, emitChange, localNumber],
  );

  const handleInputChange = useCallback((val: string) => {
    // Allow free typing for filtering; we reset later if needed
    setComboInputValue(val);
  }, []);

  const handleOpenChange = useCallback(
    (isOpen: boolean) => {
      if (!isOpen) {
        // When dropdown closes, reset to show only country code
        setComboInputValue(country.code);
      }
    },
    [country],
  );

  // --- NEW: helper to commit typed codes like "+47" or "47" ---
  const commitTypedCountryCode = useCallback(
    (raw: string): boolean => {
      const typed = raw.trim();
      if (!typed) return false;

      // Normalize "47" -> "+47"
      const normalized = typed.startsWith('+') ? typed : `+${typed}`;

      const matched = countries.find((c) => c.code.toLowerCase() === normalized.toLowerCase());
      if (matched) {
        if (matched.code !== country.code) {
          setCountry(matched);
          emitChange(matched, localNumber);
        }
        // Ensure input shows the canonical code
        setComboInputValue(matched.code);
        return true;
      }
      return false;
    },
    [countries, country.code, emitChange, localNumber],
  );

  // Commit on blur; otherwise snap back to current code
  const handleInputBlur = useCallback(() => {
    if (!commitTypedCountryCode(comboInputValue)) {
      setComboInputValue(country.code);
    }
  }, [commitTypedCountryCode, comboInputValue, country.code]);

  // Filter countries list based on typed query
  const filteredCountries = useMemo(() => {
    const query = comboInputValue.trim().toLowerCase();
    if (!query || query === country.code.toLowerCase()) {
      return countries;
    }
    return countries.filter(
      (c) => c.name.toLowerCase().includes(query) || c.code.toLowerCase().includes(query),
    );
  }, [countries, comboInputValue, country.code]);

  // Stable selected key for ComboBox
  const selectedKey = useMemo(() => {
    return country.code && country.name
      ? `${country.code}:${country.name.replaceAll(/\s+/g, '_')}`
      : null;
  }, [country.code, country.name]);

  // Render countries
  const renderedCountries = useMemo(() => {
    return filteredCountries.map((countryItem) => {
      const stableId = `${countryItem.code}:${countryItem.name.replaceAll(/\s+/g, '_')}`;
      return <CountryItem key={stableId} country={countryItem} stableId={stableId} />;
    });
  }, [filteredCountries]);

  const errorMessage = localError || errorMessageProp || errors?.[name]?.message;
  const descriptionId = description ? `${id}-description` : undefined;
  const errorId = errorMessage ? `${id}-error` : undefined;

  return (
    <div className={formStyles.inputWrapper}>
      {label && <Label htmlFor={id}>{label}</Label>}
      {description && <InputDescription id={descriptionId}>{description}</InputDescription>}

      <div className={`${componentStyles.phoneInputContainer} flex items-stretch`}>
        {/* Country Selector */}
        <ComboBox
          value={selectedKey}
          inputValue={comboInputValue}
          onChange={handleCountryChange}
          onInputChange={handleInputChange}
          onOpenChange={handleOpenChange}
          className={`${componentStyles.integratedComboBoxContainer} min-w-16 max-w-24`}
          allowsCustomValue={false}
          isDisabled={disabled}
          aria-label={labels?.countryCode ?? 'Select country code'}
          menuTrigger="input"
        >
          <div className={componentStyles.comboBoxInputWrapper}>
            <ComboBoxInput
              className={componentStyles.comboBoxInputField}
              placeholder={labels?.countryPlaceholder ?? 'Select country'}
              onBlur={handleInputBlur}
              onKeyDown={(e) => {
                // Commit typed code on Tab or Enter before focus leaves/selection changes
                if (e.key === 'Tab' || e.key === 'Enter') {
                  const val = (e.target as HTMLInputElement).value;
                  commitTypedCountryCode(val);
                  // Do not prevent default; we just ensure state is updated in time.
                }
              }}
            />
            <ComboBoxButton className={`px-2 ${textStyles.dropdownButton}`}>▾</ComboBoxButton>
          </div>

          <Popover className={`${componentStyles.popover} max-h-60 overflow-hidden`}>
            <ListBox className="max-h-60 overflow-y-auto">
              {renderedCountries}
              {filteredCountries.length === 0 && (
                <ListBoxItem
                  id="no-results"
                  textValue={labels?.noCountries ?? 'No countries found'}
                  className={`px-3 py-2 ${textStyles.emptyStateText}`}
                  isDisabled
                >
                  {labels?.noCountries ?? 'No countries found'}
                </ListBoxItem>
              )}
            </ListBox>
          </Popover>
        </ComboBox>

        {/* Phone Number Input */}
        <Input
          {...rest}
          id={id}
          aria-describedby={mergeDescribedBy(ariaDescribedBy, descriptionId, errorId)}
          aria-invalid={errorMessage || isInvalid ? true : undefined}
          type="tel"
          inputMode="numeric"
          pattern="[0-9]*"
          value={localNumber}
          onChange={handleNumberChange}
          onBlur={handleNumberBlur}
          disabled={disabled}
          placeholder={labels?.numberPlaceholder ?? 'Enter phone number'}
          unstyled
          className={cn(
            'p-2 bg-card text-(--text) border-0 rounded-none focus:ring-0 flex-1 w-full',
            className,
          )}
          // `testId` only when given, so a `data-testid` in `rest` is not overwritten.
          {...(testId === undefined ? {} : { 'data-testid': testId })}
        />
        {/* The visible input holds the national part only; the form gets the full number. */}
        <input
          type="hidden"
          name={name}
          value={localNumber ? `${country.code}${localNumber}` : ''}
          disabled={disabled}
        />
      </div>

      {/* Error Display */}
      {errorMessage && <InputError id={errorId} message={errorMessage} />}
    </div>
  );
}
