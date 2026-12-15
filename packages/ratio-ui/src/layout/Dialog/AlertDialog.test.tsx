// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { AlertDialog } from './AlertDialog';

afterEach(cleanup);

const base = {
  isOpen: true,
  onClose: () => {},
  title: 'Delete',
  primaryActionLabel: 'Delete',
  onPrimaryAction: () => {},
  confirmText: 'my-project',
};

describe('AlertDialog confirm input name', () => {
  it('defaults to English when there is no confirmLabel', () => {
    render(<AlertDialog {...base}>Sure?</AlertDialog>);
    expect(screen.getByRole('textbox', { name: 'Type "my-project" to confirm' })).toBeTruthy();
  });

  it('uses labels.confirm', () => {
    render(
      <AlertDialog {...base} labels={{ confirm: (phrase) => `Skriv «${phrase}» for å bekrefte` }}>
        Sure?
      </AlertDialog>,
    );
    expect(screen.getByRole('textbox', { name: 'Skriv «my-project» for å bekrefte' })).toBeTruthy();
  });
});
