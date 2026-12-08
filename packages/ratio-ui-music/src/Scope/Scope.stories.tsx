// @eventuras/ratio-ui-music · presentational music controls for ratio-ui
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import type { Meta, StoryObj } from '@storybook/react-vite';
import axe from 'axe-core';
import { useState, type CSSProperties, type ReactNode } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { Scope, type ScopeProps } from './Scope';

/**
 * An oscilloscope that draws the samples `read` hands it, one frame per
 * animation frame. It makes no sound. The stories feed it a synthetic sine
 * that keeps moving, as a held note on a synth does, and so a trace that
 * stands still shows the trigger at work.
 *
 * The trace is live data, so it keeps drawing under reduced motion. The
 * stories draw their frames with inline styles: this package ships plain CSS
 * and no Tailwind classes.
 */
/** A source with nothing to say yet. */
const silent: ScopeProps['read'] = () => false;

const meta = {
  title: 'Music/Scope',
  component: Scope,
  parameters: { layout: 'padded' },
  args: {
    'aria-label': 'Output waveform',
    read: silent,
  },
} satisfies Meta<typeof Scope>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A sine of 2.5 cycles per 128 samples, drifting a little each call. */
function makeSine(amplitude = 0.6) {
  let phase = 0;
  return (into: Float32Array<ArrayBuffer>) => {
    phase += 0.37;
    for (let i = 0; i < into.length; i += 1)
      into[i] = amplitude * Math.sin(phase + (2 * Math.PI * i * 2.5) / 128);
    return true;
  };
}

const panel: CSSProperties = {
  padding: '1rem',
  borderRadius: '0.75rem',
  border: '1px solid var(--border-1)',
  background: 'var(--surface)',
  color: 'var(--text)',
};

/** The same scope on a light surface and in a `.surface-dark` scope. */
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

const canvasOf = (root: HTMLElement, testId: string) =>
  within(root).getByTestId(testId) as HTMLCanvasElement;

/** Counts the pixels in a canvas that are not transparent. */
function inked(canvas: HTMLCanvasElement): number {
  const data = canvas.getContext('2d')?.getImageData(0, 0, canvas.width, canvas.height).data;
  let count = 0;
  for (let i = 3; data && i < data.length; i += 4) if ((data[i] ?? 0) > 0) count += 1;
  return count;
}

/** The rows of a canvas that have any ink in column `x`, as [top, bottom]. */
function extent(canvas: HTMLCanvasElement): number {
  const data = canvas.getContext('2d')?.getImageData(0, 0, canvas.width, canvas.height).data;
  let rows = 0;
  for (let y = 0; y < canvas.height; y += 1) {
    for (let x = 0; x < canvas.width; x += 1) {
      if ((data?.[(y * canvas.width + x) * 4 + 3] ?? 0) > 0) {
        rows += 1;
        break;
      }
    }
  }
  return rows;
}

/** `trigger="rising"`: a moving sine that stands still, on both surfaces, with the axe check. */
export const Rising: Story = {
  args: { trigger: 'rising', read: makeSine() },
  render: (args) => (
    <OnBothSurfaces>
      {(surface) => (
        <Scope
          {...args}
          aria-label={`Waveform on a ${surface} surface`}
          testId={`scope-${surface}`}
        />
      )}
    </OnBothSurfaces>
  ),
  play: async ({ canvasElement }) => {
    for (const surface of ['light', 'dark']) {
      const canvas = canvasOf(canvasElement, `scope-${surface}`);
      await waitFor(() => expect(inked(canvas)).toBeGreaterThan(0));
      await expect(canvas.getAttribute('role')).toBe('img');
      // The box is 8rem tall and the bitmap follows it at the device's pixel ratio.
      const box = canvas.getBoundingClientRect();
      await expect(canvas.height).toBe(
        Math.round(canvas.clientHeight * (window.devicePixelRatio || 1)),
      );
      await expect(box.height).toBeGreaterThanOrEqual(128);
      // Face and border come from the tokens.
      await expect(getComputedStyle(canvas).backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
    }
    // Dark surface: the screen is not the light one.
    await expect(getComputedStyle(canvasOf(canvasElement, 'scope-dark')).backgroundColor).not.toBe(
      getComputedStyle(canvasOf(canvasElement, 'scope-light')).backgroundColor,
    );
    const report = await axe.run(canvasElement);
    await expect(
      report.violations.map((violation) => `${violation.id}: ${violation.help}`),
    ).toEqual([]);
  },
};

/** `trigger="free"`: the trace starts at the first sample, so it drifts. */
export const Free: Story = {
  args: { trigger: 'free', read: makeSine() },
  render: (args) => (
    <OnBothSurfaces>
      {(surface) => (
        <Scope
          {...args}
          aria-label={`Free-running waveform, ${surface}`}
          testId={`scope-${surface}`}
        />
      )}
    </OnBothSurfaces>
  ),
  play: async ({ canvasElement }) => {
    for (const surface of ['light', 'dark']) {
      await waitFor(() =>
        expect(inked(canvasOf(canvasElement, `scope-${surface}`))).toBeGreaterThan(0),
      );
    }
  },
};

/** Before any sound `read` returns false: one flat line along the midline. */
export const Silent: Story = {
  args: { testId: 'scope', read: silent },
  play: async ({ canvasElement }) => {
    const canvas = canvasOf(canvasElement, 'scope');
    await waitFor(() => expect(inked(canvas)).toBeGreaterThan(0));
    // Midline and trace are both on the middle row: a few device px tall.
    await expect(extent(canvas)).toBeLessThan(8 * (window.devicePixelRatio || 1));
  },
};

/** `gain` scales the trace before it is drawn, and it is clamped to the screen. */
export const Gain: Story = {
  args: { testId: 'scope', read: makeSine(0.1), gain: 1 },
  render: function Render(args) {
    const [gain, setGain] = useState(1);
    return (
      <div style={{ display: 'grid', gap: '0.75rem' }}>
        <Scope {...args} gain={gain} />
        <button type="button" onClick={() => setGain(1 / 0.1)}>
          Gain 10
        </button>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = canvasOf(canvasElement, 'scope');
    await waitFor(() => expect(extent(canvas)).toBeGreaterThan(0));
    const quiet = extent(canvas);
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Gain 10' }));
    await waitFor(() => expect(extent(canvas)).toBeGreaterThan(quiet * 2));
    // Clamped to 90% of the half-height: never beyond the screen.
    await expect(extent(canvas)).toBeLessThanOrEqual(
      canvas.height * 0.9 + 4 * (window.devicePixelRatio || 1),
    );
  },
};

/** `paused`: no `read` calls, and the last frame stays. */
export const Paused: Story = {
  args: { testId: 'scope', read: fn(makeSine()), paused: true },
  play: async ({ args, canvasElement }) => {
    const canvas = canvasOf(canvasElement, 'scope');
    await waitFor(() => expect(inked(canvas)).toBeGreaterThan(0));
    await new Promise((resolve) => setTimeout(resolve, 150));
    await expect(args.read).not.toHaveBeenCalled();
  },
};

/** The box is the canvas: a `className` sets the height, and the bitmap follows. */
export const Tall: Story = {
  args: { testId: 'scope', read: makeSine(), className: 'tall' },
  render: (args) => (
    <div style={{ display: 'grid' }}>
      <style>{'.tall { height: 14rem; }'}</style>
      <Scope {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = canvasOf(canvasElement, 'scope');
    await waitFor(() =>
      expect(canvas.height).toBe(Math.round(canvas.clientHeight * (window.devicePixelRatio || 1))),
    );
    await expect(canvas.clientHeight).toBeGreaterThanOrEqual(224 - 2);
  },
};

/**
 * A Tailwind utility sets the height: the package's styles sit in the
 * `components` cascade layer, below `utilities`, so `h-48` wins over the
 * default 8rem.
 */
export const UtilityClass: Story = {
  args: { testId: 'scope', read: makeSine(), className: 'h-48' },
  play: async ({ canvasElement }) => {
    const canvas = canvasOf(canvasElement, 'scope');
    const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
    await expect(canvas.getBoundingClientRect().height).toBeCloseTo(12 * rem, 1);
    await waitFor(() =>
      expect(canvas.height).toBe(Math.round(canvas.clientHeight * (window.devicePixelRatio || 1))),
    );
  },
};
