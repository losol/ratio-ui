// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { AlertDialog, Dialog } from './index';

const find = (id: string) => document.body.querySelector(`[data-testid="${id}"]`);

describe('Dialog HTML attributes', () => {
  afterEach(cleanup);

  it('passes data-testid and id to the root', () => {
    render(
      <Dialog isOpen onClose={() => {}} data-testid="t" id="i">
        <Dialog.Heading>Title</Dialog.Heading>
      </Dialog>,
    );
    expect(find('t')?.id).toBe('i');
  });

  it('names and describes the dialog element, not the overlay', () => {
    render(
      <Dialog isOpen onClose={() => {}} aria-label="Settings" aria-describedby="d">
        <p id="d">Change how the app looks.</p>
      </Dialog>,
    );
    const dialog = document.body.querySelector('[role="dialog"]');
    expect(dialog?.getAttribute('aria-label')).toBe('Settings');
    expect(dialog?.getAttribute('aria-describedby')).toBe('d');
  });

  it('still honours the deprecated testId', () => {
    render(
      <Dialog isOpen onClose={() => {}} testId="t">
        <Dialog.Heading>Title</Dialog.Heading>
      </Dialog>,
    );
    expect(find('t')).not.toBeNull();
  });
});

describe('AlertDialog HTML attributes', () => {
  afterEach(cleanup);

  const alert = (attrs: object) => (
    <AlertDialog
      isOpen
      onClose={() => {}}
      title="Delete?"
      primaryActionLabel="Delete"
      onPrimaryAction={() => {}}
      {...attrs}
    >
      Sure?
    </AlertDialog>
  );

  it('passes data-testid and id to the root', () => {
    render(alert({ 'data-testid': 't', id: 'i' }));
    expect(find('t')?.id).toBe('i');
  });

  it('still honours the deprecated testId', () => {
    render(alert({ testId: 't' }));
    expect(find('t')).not.toBeNull();
  });
});
