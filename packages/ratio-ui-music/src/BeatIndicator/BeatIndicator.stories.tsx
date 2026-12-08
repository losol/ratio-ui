// @eventuras/ratio-ui-music · presentational music controls for ratio-ui
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import type { Meta, StoryObj } from '@storybook/react-vite';
import axe from 'axe-core';
import type { CSSProperties, ReactNode } from 'react';
import { expect, within } from 'storybook/test';

import { BeatIndicator } from './BeatIndicator';

/**
 * The dot and the numbers of a bar, with the beat now filled. It makes no
 * sound: the app says which beat is heard.
 *
 * The stories draw their frames with inline styles: this package ships plain
 * CSS and no Tailwind classes.
 */
const meta = {
  title: 'Music/BeatIndicator',
  component: BeatIndicator,
  parameters: { layout: 'padded' },
  args: { beats: 4, current: 2 },
} satisfies Meta<typeof BeatIndicator>;

export default meta;
type Story = StoryObj<typeof meta>;

const panel: CSSProperties = {
  padding: '1rem',
  borderRadius: '0.75rem',
  border: '1px solid var(--border-1)',
  background: 'var(--surface)',
  color: 'var(--text)',
};

/** The same indicator on a light surface and in a `.surface-dark` scope. */
function OnBothSurfaces({
  children,
}: Readonly<{ children: (surface: 'light' | 'dark') => ReactNode }>) {
  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <div className="surface-light" style={panel}>
        {children('light')}
      </div>
      <div className="surface-dark" style={panel}>
        {children('dark')}
      </div>
    </div>
  );
}

/** The background colour a token resolves to on the element, read through a probe. */
function tokenColour(scope: HTMLElement, token: string): string {
  const probe = document.createElement('div');
  probe.style.background = `var(${token})`;
  scope.append(probe);
  const colour = getComputedStyle(probe).backgroundColor;
  probe.remove();
  return colour;
}

/** Beat 2 of a four-beat bar: the number lit, the dot in the colour of a beat. */
export const Playing: Story = {
  args: { testId: 'beat' },
  render: (args) => (
    <OnBothSurfaces>
      {(surface) => <BeatIndicator {...args} testId={`beat-${surface}`} />}
    </OnBothSurfaces>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const surface of ['light', 'dark']) {
      const root = canvas.getByTestId(`beat-${surface}`);
      await expect(root).toHaveAttribute('data-beat', '2');
      await expect(root.querySelector('.ratio-beat__sr')?.textContent).toBe('Beat 2');
      const dot = root.querySelector<HTMLElement>('.ratio-beat__dot');
      await expect(dot).not.toBeNull();
      await expect(getComputedStyle(dot as HTMLElement).backgroundColor).toBe(
        tokenColour(root, '--beat-on'),
      );
    }

    const report = await axe.run(canvasElement);
    await expect(
      report.violations.map((violation) => `${violation.id}: ${violation.help}`),
    ).toEqual([]);
  },
};

/** On beat 1 the dot pulses in the accent colour, 1.5 times its size. */
export const Accent: Story = {
  args: { current: 1, onBeat: true, testId: 'beat' },
  render: (args) => (
    <OnBothSurfaces>
      {(surface) => <BeatIndicator {...args} testId={`beat-${surface}`} />}
    </OnBothSurfaces>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const surface of ['light', 'dark']) {
      const root = canvas.getByTestId(`beat-${surface}`);
      const dot = root.querySelector<HTMLElement>('.ratio-beat__dot') as HTMLElement;
      await expect(dot.getAttribute('data-pulse')).toBe('accent');
      await expect(getComputedStyle(dot).backgroundColor).toBe(tokenColour(root, '--beat-accent'));
    }
  },
};

/**
 * `still`: no pulse, and the dot does not scale. The dot still changes colour
 * with the beat, and the lit number carries it.
 */
export const Still: Story = {
  args: { current: 3, onBeat: true, still: true, testId: 'beat' },
  render: (args) => (
    <OnBothSurfaces>
      {(surface) => <BeatIndicator {...args} testId={`beat-${surface}`} />}
    </OnBothSurfaces>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const surface of ['light', 'dark']) {
      const root = canvas.getByTestId(`beat-${surface}`);
      const dot = root.querySelector<HTMLElement>('.ratio-beat__dot') as HTMLElement;
      await expect(dot.hasAttribute('data-pulse')).toBe(false);
      await expect(root.querySelector('[data-lit]')?.textContent).toBe('3');
    }
  },
};

/** A waltz: three beats, and the count-in before the line in its own colour. */
export const WaltzCountIn: Story = {
  args: { beats: 3, current: 1, countIn: true, testId: 'beat' },
  render: (args) => (
    <OnBothSurfaces>
      {(surface) => <BeatIndicator {...args} testId={`beat-${surface}`} />}
    </OnBothSurfaces>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const surface of ['light', 'dark']) {
      const root = canvas.getByTestId(`beat-${surface}`);
      await expect(root).toHaveAttribute('data-count-in', 'true');
      await expect(root.querySelectorAll('.ratio-beat__number')).toHaveLength(3);
      const dot = root.querySelector<HTMLElement>('.ratio-beat__dot') as HTMLElement;
      await expect(getComputedStyle(dot).backgroundColor).toBe(
        tokenColour(root, '--beat-count-in'),
      );
    }
  },
};

/** Stopped: nothing is lit, the dot is in the colour of rest, and nothing is said. */
export const Stopped: Story = {
  args: { current: null, testId: 'beat' },
  render: (args) => (
    <OnBothSurfaces>
      {(surface) => <BeatIndicator {...args} testId={`beat-${surface}`} />}
    </OnBothSurfaces>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const surface of ['light', 'dark']) {
      const root = canvas.getByTestId(`beat-${surface}`);
      await expect(root.querySelector('[data-lit]')).toBeNull();
      await expect(root.hasAttribute('data-beat')).toBe(false);
      await expect(root.querySelector('.ratio-beat__sr')?.textContent).toBe('');
      const dot = root.querySelector<HTMLElement>('.ratio-beat__dot') as HTMLElement;
      await expect(getComputedStyle(dot).backgroundColor).toBe(tokenColour(root, '--beat-off'));
    }

    const report = await axe.run(canvasElement);
    await expect(
      report.violations.map((violation) => `${violation.id}: ${violation.help}`),
    ).toEqual([]);
  },
};
