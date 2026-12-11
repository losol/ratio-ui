// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { ProgressRing } from './ProgressRing';

describe('ProgressRing accessible name', () => {
  afterEach(cleanup);

  it('takes aria-label', () => {
    render(<ProgressRing value={3} max={5} aria-label="Wellbeing" />);
    expect(screen.getByRole('meter', { name: 'Wellbeing' })).toBeTruthy();
  });

  it('prefers aria-labelledby and sets no aria-label then', () => {
    render(
      <>
        <span id="ring-name">Activity</span>
        <ProgressRing value={3} max={5} aria-labelledby="ring-name" aria-label="Ignored" />
      </>,
    );
    const ring = screen.getByRole('meter', { name: 'Activity' });
    expect(ring.getAttribute('aria-label')).toBeNull();
  });

  it('prefers aria-label over the deprecated label', () => {
    render(<ProgressRing value={3} max={5} aria-label="New" label="Old" />);
    expect(screen.getByRole('meter', { name: 'New' })).toBeTruthy();
  });

  it('still takes the deprecated label', () => {
    render(<ProgressRing value={3} max={5} label="Social" />);
    expect(screen.getByRole('meter', { name: 'Social' })).toBeTruthy();
  });

  it('falls back to "{value} of {max}"', () => {
    render(<ProgressRing value={3} max={5} />);
    expect(screen.getByRole('meter', { name: '3 of 5' })).toBeTruthy();
  });
});
