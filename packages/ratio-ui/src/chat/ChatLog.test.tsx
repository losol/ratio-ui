// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { ChatLog } from './ChatLog';

afterEach(cleanup);

describe('ChatLog HTML attributes', () => {
  it('passes id and data-testid to the log root', () => {
    const view = render(<ChatLog messages={[]} id="log1" data-testid="log" />);
    const root = view.getByRole('log');
    expect(root.id).toBe('log1');
    expect(root.getAttribute('data-testid')).toBe('log');
  });

  it('still honours the deprecated testId', () => {
    const view = render(<ChatLog messages={[]} testId="old" />);
    expect(view.getByRole('log').getAttribute('data-testid')).toBe('old');
  });
});
