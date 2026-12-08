// @eventuras/ratio-ui-music · presentational music controls for ratio-ui
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import type { Meta, StoryObj } from '@storybook/react-vite';
import axe from 'axe-core';
import { useState, type CSSProperties, type ReactNode } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { PlayToggle, type PlayToggleProps } from './PlayToggle';

/**
 * A button that starts and stops the music. It is ratio-ui's `Button`, so it
 * needs ratio-ui's stylesheet. The stories draw their frames with inline
 * styles: this package ships plain CSS and no Tailwind classes.
 */
const meta = {
  title: 'Music/PlayToggle',
  component: PlayToggle,
  parameters: { layout: 'padded' },
  args: {
    playing: false,
    onPress: fn(),
  },
} satisfies Meta<typeof PlayToggle>;

export default meta;
type Story = StoryObj<typeof meta>;

const panel: CSSProperties = {
  padding: '1rem',
  borderRadius: '0.75rem',
  border: '1px solid var(--border-1)',
  background: 'var(--surface)',
  color: 'var(--text)',
};

/** The same toggle on a light surface and in a `.surface-dark` scope. */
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

/** A toggle that keeps whether it is playing, as an app does. */
function Toggle(props: Readonly<PlayToggleProps>) {
  const [playing, setPlaying] = useState(props.playing);
  return (
    <PlayToggle
      {...props}
      playing={playing}
      onPress={() => {
        setPlaying((on) => !on);
        props.onPress();
      }}
    />
  );
}

/** Stopped: the primary style, the ▶ and the word Play. */
export const Stopped: Story = {
  args: { playing: false, testId: 'toggle' },
  render: (args) => (
    <OnBothSurfaces>
      {(surface) => <PlayToggle {...args} testId={`toggle-${surface}`} />}
    </OnBothSurfaces>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    for (const surface of ['light', 'dark']) {
      const button = canvas.getByTestId(`toggle-${surface}`);
      await expect(button.textContent).toContain('Play');
      await expect(button.hasAttribute('aria-pressed')).toBe(false);
    }
    await expect(args.onPress).not.toHaveBeenCalled();

    const report = await axe.run(canvasElement);
    await expect(
      report.violations.map((violation) => `${violation.id}: ${violation.help}`),
    ).toEqual([]);
  },
};

/** Playing: the secondary style, the ■ and the word Stop. */
export const Playing: Story = {
  args: { playing: true, testId: 'toggle' },
  render: (args) => (
    <OnBothSurfaces>
      {(surface) => <PlayToggle {...args} testId={`toggle-${surface}`} />}
    </OnBothSurfaces>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const surface of ['light', 'dark']) {
      const button = canvas.getByTestId(`toggle-${surface}`);
      await expect(button.textContent).toContain('Stop');
      await expect(button.hasAttribute('aria-pressed')).toBe(false);
    }

    const report = await axe.run(canvasElement);
    await expect(
      report.violations.map((violation) => `${violation.id}: ${violation.help}`),
    ).toEqual([]);
  },
};

/** Press it: the words swap, and each press is one call to `onPress`. */
export const Toggling: Story = {
  args: { playing: false, testId: 'toggle' },
  render: (args) => <Toggle {...args} />,
  play: async ({ args, canvasElement }) => {
    const user = userEvent.setup();
    const button = within(canvasElement).getByTestId('toggle');

    await user.click(button);
    await expect(args.onPress).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(button.textContent).toContain('Stop'));

    await user.click(button);
    await expect(args.onPress).toHaveBeenCalledTimes(2);
    await waitFor(() => expect(button.textContent).toContain('Play'));
  },
};

/** Disabled: it stays visible and presses do nothing. */
export const Disabled: Story = {
  args: { playing: false, isDisabled: true, testId: 'toggle' },
  render: (args) => (
    <OnBothSurfaces>
      {(surface) => <PlayToggle {...args} testId={`toggle-${surface}`} />}
    </OnBothSurfaces>
  ),
  play: async ({ args, canvasElement }) => {
    const user = userEvent.setup();
    const button = within(canvasElement).getByTestId('toggle-light');
    await expect(button).toHaveAttribute('disabled');
    await user.click(button);
    await expect(args.onPress).not.toHaveBeenCalled();
  },
};
