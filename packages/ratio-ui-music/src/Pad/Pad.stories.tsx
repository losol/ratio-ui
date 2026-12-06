// @eventuras/ratio-ui-music · presentational music controls for ratio-ui
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import type { Meta, StoryObj } from '@storybook/react-vite';
import axe from 'axe-core';
import { useState, type CSSProperties, type ReactNode } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { Pad, type PadProps } from './Pad';

/**
 * One big button that reports a press when it goes down and when it lets go:
 * a tap target, or one pad of a sampler. It makes no sound. The stories keep
 * the held state in their own state, as an app would.
 *
 * The stories draw their frames with inline styles: this package ships plain
 * CSS and no Tailwind classes.
 */
const meta = {
  title: 'Music/Pad',
  component: Pad,
  parameters: { layout: 'padded' },
  args: {
    children: 'Tap here',
    'aria-label': 'Tap here to play',
    onDown: fn(),
    onUp: fn(),
  },
} satisfies Meta<typeof Pad>;

export default meta;
type Story = StoryObj<typeof meta>;

const panel: CSSProperties = {
  padding: '1rem',
  borderRadius: '0.75rem',
  border: '1px solid var(--border-1)',
  background: 'var(--surface)',
  color: 'var(--text)',
};

/** The same pads on a light surface and in a `.surface-dark` scope. */
function OnBothSurfaces({ children }: Readonly<{ children: (surface: 'light' | 'dark') => ReactNode }>) {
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

/** A pad that keeps which sources hold it, as an app does. */
function Held(props: Readonly<PadProps>) {
  const [sources, setSources] = useState<string[]>([]);
  return (
    <Pad
      {...props}
      held={props.held || sources.length > 0}
      onDown={(press) => {
        setSources((all) => [...all, press.source]);
        props.onDown?.(press);
      }}
      onUp={(press) => {
        setSources((all) => all.filter((source) => source !== press.source));
        props.onUp?.(press);
      }}
    />
  );
}

/** A pointer event on the pad, as a browser sends it. */
const send = (pad: HTMLElement, type: 'pointerdown' | 'pointerup', pointerId: number, pointerType = 'touch') =>
  pad.dispatchEvent(new PointerEvent(type, { pointerId, pointerType, bubbles: true, cancelable: true, button: 0 }));

const noViolations = async (root: HTMLElement, exclude: string[] = []) => {
  const report = await axe.run({ include: [root], exclude: exclude.map((selector) => [selector]) });
  await expect(report.violations.map((violation) => `${violation.id}: ${violation.help} ${violation.nodes.map((node) => `${node.target.join(' ')}: ${node.any.map((check) => check.message).join('|')}`).join(' ;; ')}`)).toEqual([]);
};

/** A full-width tap target. A mouse press goes down and comes up; the pad shows held in between. */
export const Wide: Story = {
  args: { shape: 'wide', testId: 'pad' },
  render: (args) => (
    <OnBothSurfaces>
      {(surface) => <Held {...args} aria-label={`Tap here on a ${surface} surface`} testId={`pad-${surface}`} />}
    </OnBothSurfaces>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    for (const surface of ['light', 'dark']) {
      const pad = canvas.getByTestId(`pad-${surface}`);
      await expect(pad.getBoundingClientRect().height).toBeGreaterThanOrEqual(120);
      const rest = getComputedStyle(pad).backgroundColor;
      send(pad, 'pointerdown', 21, 'mouse');
      await waitFor(() => expect(pad).toHaveAttribute('data-held', 'true'));
      await waitFor(() => expect(getComputedStyle(pad).backgroundColor).not.toBe(rest));
      send(pad, 'pointerup', 21, 'mouse');
      await waitFor(() => expect(pad).not.toHaveAttribute('data-held'));
    }
    await expect(args.onDown).toHaveBeenCalledTimes(2);
    await expect(args.onUp).toHaveBeenCalledTimes(2);
    await noViolations(canvasElement);
  },
};

/** A grid of square pads, one of them selected, one dimmed and one held by the app. The corner number is read ahead of the name. */
export const Grid: Story = {
  render: (args) => (
    <OnBothSurfaces>
      {(surface) => (
        <div
          data-testid={`grid-${surface}`}
          style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '0.5rem', maxWidth: 480 }}
        >
          {['Horn', 'Bell', 'Wave', 'Gull', 'Rope', 'Engine', 'Deck', 'Quay'].map((name, index) => (
            <Held
              key={name}
              {...args}
              aria-label={`${index + 1} ${name}`}
              corner={index + 1}
              selected={index === 1}
              dimmed={index === 7}
              held={index === 2}
              testId={`pad-${surface}-${index + 1}`}
            >
              {name}
            </Held>
          ))}
        </div>
      )}
    </OnBothSurfaces>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const surface of ['light', 'dark']) {
      const pad = (n: number) => canvas.getByTestId(`pad-${surface}-${n}`);
      const box = pad(1).getBoundingClientRect();
      await expect(Math.abs(box.width - box.height)).toBeLessThan(1);
      await expect(pad(2)).toHaveAttribute('aria-pressed', 'true');
      await expect(pad(1)).toHaveAttribute('aria-pressed', 'false');
      await expect(pad(3)).toHaveAttribute('data-held', 'true');
      await expect(getComputedStyle(pad(8)).opacity).toBe('0.5');
      // The selected pad has a border that the others lack.
      await expect(getComputedStyle(pad(2)).borderTopColor).not.toBe(getComputedStyle(pad(1)).borderTopColor);
      // The corner text is drawn and stays out of the accessible name.
      await expect(within(pad(1)).getByText('1')).toBeVisible();
      await expect(canvas.getAllByRole('button', { name: '4 Gull' })).toHaveLength(2);
    }
    // A dimmed pad is half opacity on purpose, as an inactive control: axe
    // measures its contrast all the same.
    await noViolations(canvasElement, ['[data-dimmed]']);
  },
};

/** Two pointers are two presses: the pad is held until both are up. */
export const TwoPointers: Story = {
  args: { shape: 'wide', testId: 'pad' },
  render: (args) => (
    <OnBothSurfaces>{(surface) => <Held {...args} testId={`pad-${surface}`} />}</OnBothSurfaces>
  ),
  play: async ({ args, canvasElement }) => {
    const pad = within(canvasElement).getByTestId('pad-light');
    const down = (pointerId: number) => send(pad, 'pointerdown', pointerId);
    const up = (pointerId: number) => send(pad, 'pointerup', pointerId);
    down(11);
    down(12);
    await waitFor(() => expect(args.onDown).toHaveBeenCalledTimes(2));
    up(11);
    await waitFor(() => expect(args.onUp).toHaveBeenCalledTimes(1));
    await expect(pad).toHaveAttribute('data-held', 'true');
    up(12);
    await waitFor(() => expect(pad).not.toHaveAttribute('data-held'));
    await expect(args.onUp).toHaveBeenCalledTimes(2);
  },
};

/** Enter and Space press the focused pad, once per key down. A held key repeating does not press again. */
export const Keyboard: Story = {
  args: { testId: 'pad', shape: 'wide' },
  render: (args) => <Held {...args} />,
  play: async ({ args, canvasElement }) => {
    const user = userEvent.setup();
    const pad = within(canvasElement).getByTestId('pad');
    pad.focus();
    await expect(pad).toHaveFocus();
    await user.keyboard('{Enter>}');
    await waitFor(() => expect(pad).toHaveAttribute('data-held', 'true'));
    await user.keyboard('{/Enter}');
    await waitFor(() => expect(pad).not.toHaveAttribute('data-held'));
    await user.keyboard(' ');
    await expect(args.onDown).toHaveBeenCalledTimes(2);
    await expect(args.onUp).toHaveBeenCalledTimes(2);
    await expect(args.onDown).toHaveBeenLastCalledWith(expect.objectContaining({ source: 'key:Space', pointerType: 'keyboard' }));
  },
};

/** What Civitas' tap pad is: not in the Tab order, named by `aria-label`, found by its test id. */
export const NotFocusable: Story = {
  args: { shape: 'wide', focusable: false, 'aria-label': 'Tap here to the beat', testId: 'tap-pad', children: 'Tap here' },
  render: (args) => <Held {...args} />,
  play: async ({ args, canvasElement }) => {
    const user = userEvent.setup();
    const pad = within(canvasElement).getByTestId('tap-pad');
    await expect(pad).toHaveAttribute('tabindex', '-1');
    await user.tab();
    await expect(pad).not.toHaveFocus();
    await user.pointer({ keys: '[MouseLeft]', target: pad });
    await expect(args.onDown).toHaveBeenCalledTimes(1);
    await expect(args.onUp).toHaveBeenCalledTimes(1);
    await noViolations(canvasElement);
  },
};

/** Disabled: visible, named, and deaf to presses. */
export const Disabled: Story = {
  args: { testId: 'pad', isDisabled: true, shape: 'wide' },
  play: async ({ args, canvasElement }) => {
    const pad = within(canvasElement).getByTestId('pad');
    await userEvent.pointer({ keys: '[MouseLeft]', target: pad });
    await expect(args.onDown).not.toHaveBeenCalled();
    await expect(pad).toHaveAttribute('aria-disabled', 'true');
    await expect(pad).toBeVisible();
    await noViolations(canvasElement);
  },
};
