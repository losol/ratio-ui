// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import type React from 'react';

import type { FieldErrorMap } from '../Input/InputProps';

type ErrorProps = {
  id?: string;
  /** The message to show. Wins over `errors`. */
  message?: string;
  /**
   * @deprecated Pass `message`. Still honoured until the next major.
   * Keyed by `name`.
   */
  errors?: FieldErrorMap;
  /** @deprecated Only needed with `errors`. */
  name?: string;
  className?: string;
};

const InputError: React.FC<ErrorProps> = ({
  id,
  message,
  errors,
  name,
  className = 'text-error-text',
}) => {
  const errorMessage = message || (name === undefined ? undefined : errors?.[name]?.message);

  if (!errorMessage) return null;

  return (
    <p id={id} role="alert" className={className}>
      {errorMessage}
    </p>
  );
};

export { InputError };
