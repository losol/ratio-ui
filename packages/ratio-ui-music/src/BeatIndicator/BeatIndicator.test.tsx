// @eventuras/ratio-ui-music · presentational music controls for ratio-ui
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

// @vitest-environment jsdom

import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { BeatIndicator, type BeatIndicatorProps } from './BeatIndicator';

afterEach(cleanup);

function renderBeat(props: Partial<BeatIndicatorProps> = {}) {
  return render(<BeatIndicator beats={4} current={null} testId="beat" {...props} />);
}

const root = () => screen.getByTestId('beat');
const dot = () => root().querySelector<HTMLElement>('.ratio-beat__dot');
const lit = () => Array.from(root().querySelectorAll<HTMLElement>('[data-lit]'));
const spoken = () => root().querySelector<HTMLElement>('.ratio-beat__sr');

describe('BeatIndicator rendering', () => {
  it('shows the numbers 1 to beats, with the beat now filled and no other', () => {
    renderBeat({ beats: 3, current: 2 });
    const numbers = within(root())
      .getAllByText(/^\d$/)
      .map((element) => element.textContent);
    expect(numbers).toEqual(['1', '2', '3']);
    expect(lit()).toHaveLength(1);
    expect(lit()[0]?.textContent).toBe('2');
  });

  it('lights nothing and leaves data-beat off while stopped', () => {
    renderBeat({ current: null });
    expect(lit()).toHaveLength(0);
    expect(root().hasAttribute('data-beat')).toBe(false);
  });

  it('puts the beat now on the root as data-beat', () => {
    renderBeat({ current: 3 });
    expect(root().getAttribute('data-beat')).toBe('3');
  });

  it('puts className and testId on the root', () => {
    renderBeat({ current: 1, className: 'rack' });
    expect(root().classList.contains('ratio-beat')).toBe(true);
    expect(root().classList.contains('rack')).toBe(true);
  });
});

describe('BeatIndicator count-in', () => {
  it('marks the count-in on the root', () => {
    renderBeat({ current: 1, countIn: true });
    expect(root().getAttribute('data-count-in')).toBe('true');
  });

  it('has no count-in mark outside the count-in', () => {
    renderBeat({ current: 1 });
    expect(root().hasAttribute('data-count-in')).toBe(false);
  });
});

describe('BeatIndicator pulse', () => {
  it('pulses on a beat, and accents beat 1', () => {
    const { rerender } = renderBeat({ current: 2, onBeat: true });
    expect(dot()?.getAttribute('data-pulse')).toBe('beat');

    rerender(<BeatIndicator beats={4} current={1} onBeat testId="beat" />);
    expect(dot()?.getAttribute('data-pulse')).toBe('accent');
  });

  it('remounts the dot on each beat, so the pulse restarts when onBeat stays true', () => {
    const { rerender } = renderBeat({ current: 2, onBeat: true });
    const first = dot();
    rerender(<BeatIndicator beats={4} current={3} onBeat testId="beat" />);
    const second = dot();
    expect(second).not.toBe(first);
    expect(second?.getAttribute('data-pulse')).toBe('beat');
  });

  it('does not pulse without onBeat', () => {
    renderBeat({ current: 1 });
    expect(dot()?.hasAttribute('data-pulse')).toBe(false);
  });

  it('does not pulse while still, though the dot keeps the colour of the beat', () => {
    renderBeat({ current: 1, onBeat: true, still: true });
    expect(dot()?.hasAttribute('data-pulse')).toBe(false);
    expect(root().getAttribute('data-beat')).toBe('1');
  });

  it('does not pulse while stopped', () => {
    renderBeat({ current: null, onBeat: true });
    expect(dot()?.hasAttribute('data-pulse')).toBe(false);
  });
});

describe('BeatIndicator speech', () => {
  it('says the current beat in one visually hidden span, with the default words', () => {
    renderBeat({ current: 3 });
    expect(spoken()?.textContent).toBe('Beat 3');
  });

  it('says the words of labels.beat', () => {
    renderBeat({ current: 2, labels: { beat: (n) => `Temps ${n}` } });
    expect(spoken()?.textContent).toBe('Temps 2');
  });

  it('says nothing while stopped', () => {
    renderBeat({ current: null });
    expect(spoken()?.textContent).toBe('');
  });

  it('hides the visuals from assistive technology and is not a live region', () => {
    const { container } = renderBeat({ current: 1 });
    expect(dot()?.getAttribute('aria-hidden')).toBe('true');
    expect(container.querySelector('.ratio-beat__numbers')?.getAttribute('aria-hidden')).toBe(
      'true',
    );
    expect(spoken()?.closest('[aria-hidden="true"]')).toBeNull();
    expect(root().getAttribute('aria-live')).toBeNull();
    expect(root().getAttribute('role')).toBeNull();
  });
});
