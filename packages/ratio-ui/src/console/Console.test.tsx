// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { Console } from './Console';

afterEach(cleanup);

describe('Console HTML attributes', () => {
  it('passes id and data-testid to the root', () => {
    const view = render(<Console id="c1" data-testid="console" />);
    const root = view.container.firstElementChild as HTMLElement;
    expect(root.id).toBe('c1');
    expect(root.getAttribute('data-testid')).toBe('console');
  });

  it('still honours the deprecated testId', () => {
    const view = render(<Console testId="old" />);
    expect(view.container.firstElementChild?.getAttribute('data-testid')).toBe('old');
  });

  it('passes id and data-testid to an entry row, static or expandable', () => {
    const base = { timestamp: '10:00', level: 'info', message: 'hi' } as const;
    const view = render(
      <>
        <Console.Entry {...base} id="e1" data-testid="static" />
        <Console.Entry {...base} id="e2" data-testid="open">
          detail
        </Console.Entry>
        <Console.Entry {...base} testId="old" />
      </>,
    );
    expect(view.getByTestId('static').id).toBe('e1');
    expect(view.getByTestId('open').id).toBe('e2');
    expect(view.getByTestId('open').tagName).toBe('BUTTON');
    expect(view.getByTestId('old')).toBeTruthy();
  });
});
