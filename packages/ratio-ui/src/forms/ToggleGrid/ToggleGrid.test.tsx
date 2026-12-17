// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { ToggleGrid } from './ToggleGrid';

describe('ToggleGrid HTML attributes', () => {
  afterEach(cleanup);

  it('passes data-testid and id to the root', () => {
    const { container } = render(
      <ToggleGrid
        aria-label="Grid"
        rows={[{ id: 'a', label: 'A' }]}
        columns={[{ id: '1' }]}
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
      <ToggleGrid
        aria-label="Grid"
        rows={[{ id: 'a', label: 'A' }]}
        columns={[{ id: '1' }]}
        testId="t"
      />,
    );
    expect((container.firstElementChild as HTMLElement).getAttribute('data-testid')).toBe('t');
  });
});

describe('ToggleGrid form submission', () => {
  afterEach(cleanup);

  const grid = (props: Partial<React.ComponentProps<typeof ToggleGrid>>) => (
    <form>
      <ToggleGrid
        aria-label="Slots"
        rows={[{ id: 'mon', label: 'Mon' }]}
        columns={[{ id: '9' }, { id: '10' }, { id: '11' }]}
        {...props}
      />
    </form>
  );

  it('submits one entry per cell that is on, under name', () => {
    const { container } = render(grid({ name: 'slots', defaultSelectedKeys: ['mon:9', 'mon:11'] }));
    const form = container.querySelector('form') as HTMLFormElement;
    expect(new FormData(form).getAll('slots')).toEqual(['mon:9', 'mon:11']);
  });

  it('follows controlled selection, and submits nothing when none is on or it is disabled', () => {
    const { container, rerender } = render(grid({ name: 'slots', selectedKeys: ['mon:10'] }));
    const form = container.querySelector('form') as HTMLFormElement;
    expect(new FormData(form).getAll('slots')).toEqual(['mon:10']);
    rerender(grid({ name: 'slots', selectedKeys: [] }));
    expect(new FormData(form).has('slots')).toBe(false);
    rerender(grid({ name: 'slots', selectedKeys: ['mon:10'], isDisabled: true }));
    expect(new FormData(form).has('slots')).toBe(false);
  });
});
