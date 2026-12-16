// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { Switch } from './Switch';

describe('Switch HTML attributes', () => {
  afterEach(cleanup);

  it('passes data-testid and id to the root', () => {
    const { container } = render(
      <Switch data-testid="t" id="i">
        Notify
      </Switch>,
    );
    const root = container.querySelector('label') as HTMLElement;
    expect(root.getAttribute('data-testid')).toBe('t');
    // `id` goes to the field's input, as it always did.
    expect((container.querySelector('input') as HTMLInputElement).id).toBe('i');
  });

  it('still honours the deprecated testId', () => {
    const { container } = render(<Switch testId="t">Notify</Switch>);
    expect((container.querySelector('label') as HTMLElement).getAttribute('data-testid')).toBe('t');
  });
});
