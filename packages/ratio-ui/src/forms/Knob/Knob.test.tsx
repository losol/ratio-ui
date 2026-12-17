// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { Knob } from './Knob';

describe('Knob HTML attributes', () => {
  afterEach(cleanup);

  it('passes data-testid and id to the root', () => {
    const { container } = render(<Knob label="Cutoff" data-testid="t" id="i" />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.getAttribute('data-testid')).toBe('t');
    expect(root.id).toBe('i');
  });

  it('still honours the deprecated testId', () => {
    const { container } = render(<Knob label="Cutoff" testId="t" />);
    expect((container.firstElementChild as HTMLElement).getAttribute('data-testid')).toBe('t');
  });
});

describe('Knob form submission', () => {
  afterEach(cleanup);

  it('submits its value under name', () => {
    const { container } = render(
      <form>
        <Knob name="cutoff" label="Cutoff" defaultValue={42} />
      </form>,
    );
    const form = container.querySelector('form') as HTMLFormElement;
    expect(new FormData(form).getAll('cutoff')).toEqual(['42']);
  });

  it('submits nothing without name or when disabled', () => {
    const { container, rerender } = render(
      <form>
        <Knob label="Cutoff" defaultValue={42} />
      </form>,
    );
    const form = container.querySelector('form') as HTMLFormElement;
    expect([...new FormData(form).keys()]).toEqual([]);
    rerender(
      <form>
        <Knob name="cutoff" label="Cutoff" defaultValue={42} isDisabled />
      </form>,
    );
    expect(new FormData(form).has('cutoff')).toBe(false);
  });
});
