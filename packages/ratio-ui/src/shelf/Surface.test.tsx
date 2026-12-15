// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { Surface } from './index';

describe('Surface HTML attributes', () => {
  afterEach(cleanup);

  it('passes data-testid and id to the root', () => {
    const { container } = render(
      <Surface.Column
        aria-label="Form"
        items={[]}
        onChange={() => {}}
        renderItem={() => null}
        data-testid="t"
        id="i"
      />,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.getAttribute('data-testid')).toBe('t');
    expect(root.id).toBe('i');
  });

  it('still honours the deprecated testId', () => {
    const { container } = render(
      <Surface.Column
        aria-label="Form"
        items={[]}
        onChange={() => {}}
        renderItem={() => null}
        testId="t"
      />,
    );
    expect((container.firstElementChild as HTMLElement).getAttribute('data-testid')).toBe('t');
  });

  it('derives the zone id from the deprecated testId only', () => {
    const { container } = render(
      <Surface.Column
        aria-label="Form"
        items={[]}
        onChange={() => {}}
        renderItem={() => null}
        testId="t"
      />,
    );
    expect(container.querySelector('[data-testid="t-zone"]')).not.toBeNull();
  });
});
