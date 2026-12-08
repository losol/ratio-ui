// @eventuras/ratio-ui-music · presentational music controls for ratio-ui
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import type { Meta, StoryObj } from '@storybook/react-vite';
import axe from 'axe-core';
import { useState, type CSSProperties, type ReactNode } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { isBlackKey, type MusicPress } from '../core';

import { PianoKeyboard, type PianoKeyboardProps } from './PianoKeyboard';

/**
 * A piano keyboard that draws its keys and reports presses. It makes no
 * sound. The stories hold the keys that are down in their own state, as an
 * app would: the keyboard itself only remembers which pointer holds which key.
 *
 * The stories draw their frames with inline styles: this package ships plain
 * CSS and no Tailwind classes.
 */
const meta = {
  title: 'Music/PianoKeyboard',
  component: PianoKeyboard,
  parameters: { layout: 'padded' },
  args: {
    'aria-label': 'Piano',
    from: 48,
    to: 84,
    onPress: fn(),
    onDown: fn(),
    onUp: fn(),
    onOverflowChange: fn(),
  },
} satisfies Meta<typeof PianoKeyboard>;

export default meta;
type Story = StoryObj<typeof meta>;

const LETTERS = ['C', '', 'D', '', 'E', 'F', '', 'G', '', 'A', '', 'B'];
/** The letter of a white key, and the octave on each C. */
const letter = (midi: number): ReactNode => {
  const name = LETTERS[midi % 12];
  if (!name) return null;
  return name === 'C' ? `C${Math.floor(midi / 12) - 1}` : name;
};

/** A keyboard whose held keys the story keeps, as an app does. */
function Held(props: Readonly<PianoKeyboardProps>) {
  const [held, setHeld] = useState<{ midi: number; source: string }[]>([]);
  return (
    <PianoKeyboard
      {...props}
      down={[...(props.down ?? []), ...held.map((key) => key.midi)]}
      onDown={(midi, press) => {
        setHeld((keys) => [...keys, { midi, source: press.source }]);
        props.onDown?.(midi, press);
      }}
      onUp={(midi, press) => {
        setHeld((keys) =>
          keys.filter((key) => !(key.midi === midi && key.source === press.source)),
        );
        props.onUp?.(midi, press);
      }}
    />
  );
}

const panel: CSSProperties = {
  padding: '1rem',
  borderRadius: '0.75rem',
  border: '1px solid var(--border-1)',
  background: 'var(--surface)',
  color: 'var(--text)',
};

/** The same keyboard on a light surface and in a `.surface-dark` scope. */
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

const keyOf = (root: HTMLElement, midi: number) => {
  const key = root.querySelector<HTMLButtonElement>(`[data-midi="${midi}"]`);
  if (!key) throw new Error(`No key ${midi}`);
  return key;
};

/** The last press a mocked callback was handed. */
const lastPress = (mock: unknown): [number, MusicPress] => {
  const call = (mock as { mock: { calls: [number, MusicPress][] } }).mock.calls.at(-1);
  if (!call) throw new Error('The callback was not called');
  return call;
};

/**
 * Three octaves of playable keys: each white key between 44 and 72 px wide,
 * scrolling sideways where they do not all fit. Press, hold and release: the
 * story marks the keys that are down.
 */
export const Playable: Story = {
  args: { testId: 'keys', keyLabel: letter, markMiddleC: true, focusRange: { from: 60, to: 72 } },
  render: (args) => <Held {...args} />,
  play: async ({ args, canvasElement }) => {
    const user = userEvent.setup();
    const canvas = within(canvasElement);
    const keys = canvas.getByTestId('keys');
    const c4 = keyOf(keys, 60);

    // A press is reported when the pointer goes down, with the event's time.
    const before = performance.now();
    await user.pointer({ keys: '[MouseLeft>]', target: c4 });
    const [midi, press] = lastPress(args.onDown);
    await expect(midi).toBe(60);
    await expect(press.source).toMatch(/^pointer:\d+$/);
    await expect(press.pointerType).toBe('mouse');
    await expect(press.at).toBeGreaterThanOrEqual(before - 1);
    await expect(press.at).toBeLessThanOrEqual(performance.now());
    await waitFor(() => expect(c4).toHaveAttribute('data-down', 'moved'));

    // The pointer is onDown's: neither it nor the click that follows the
    // release calls onPress.
    await user.pointer({ keys: '[/MouseLeft]', target: c4 });
    await expect(lastPress(args.onUp)[0]).toBe(60);
    await expect(lastPress(args.onUp)[1].source).toBe(press.source);
    await waitFor(() => expect(c4).not.toHaveAttribute('data-down'));
    await expect(args.onPress).not.toHaveBeenCalled();

    // The keyboard is one Tab stop; the arrows move through the keys.
    c4.focus();
    await user.keyboard('{ArrowRight}');
    await expect(keyOf(keys, 61)).toHaveFocus();
    // With `onDown`, Enter is a press like the pointer's: onDown and onUp,
    // and no onPress.
    await user.keyboard('{Enter}');
    await expect(lastPress(args.onDown)).toEqual([
      61,
      expect.objectContaining({ source: 'key:Enter', pointerType: 'keyboard' }),
    ]);
    await expect(lastPress(args.onUp)).toEqual([
      61,
      expect.objectContaining({ source: 'key:Enter', pointerType: 'keyboard' }),
    ]);
    await expect(args.onDown).toHaveBeenCalledTimes(2);
    await expect(args.onUp).toHaveBeenCalledTimes(2);
    await expect(args.onPress).not.toHaveBeenCalled();
    await expect(keys.querySelectorAll('[tabindex="0"]')).toHaveLength(1);
    await expect(keys.querySelector('[aria-pressed]')).toBeNull();
  },
};

/**
 * Enter and Space hold the focused key for as long as they are held: one
 * `onDown` when the key goes down, one `onUp` when it comes up, however long
 * it repeats. The keyboard shows the held key down itself, here with no
 * `down` from the app. Focus that moves on (the arrows) lets go of it.
 */
export const HeldWithTheKeyboard: Story = {
  args: { testId: 'keys', from: 60, to: 72, keyLabel: letter },
  render: (args) => (
    <div style={{ display: 'grid', gap: '0.75rem', justifyItems: 'start' }}>
      <button type="button">Before the keys</button>
      <PianoKeyboard {...args} />
    </div>
  ),
  play: async ({ args, canvasElement }) => {
    const user = userEvent.setup();
    const canvas = within(canvasElement);
    const keys = canvas.getByTestId('keys');
    const c4 = keyOf(keys, 60);

    // Tab lands on the keyboard's one Tab stop.
    canvas.getByRole('button', { name: 'Before the keys' }).focus();
    await user.tab();
    await expect(c4).toHaveFocus();

    // Hold Space: one onDown, with the event's time, and the key goes down.
    const before = performance.now();
    await user.keyboard('[Space>]');
    await expect(args.onDown).toHaveBeenCalledTimes(1);
    const [midi, press] = lastPress(args.onDown);
    await expect(midi).toBe(60);
    await expect(press).toEqual(
      expect.objectContaining({ source: 'key:Space', pointerType: 'keyboard' }),
    );
    await expect(press.at).toBeGreaterThanOrEqual(before - 1);
    await expect(press.at).toBeLessThanOrEqual(performance.now());
    await waitFor(() => expect(c4).toHaveAttribute('data-down', 'moved'));
    await waitFor(() => expect(getComputedStyle(c4).transform).toBe('matrix(1, 0, 0, 1, 0, 3)'));
    await expect(args.onUp).not.toHaveBeenCalled();

    // Let go: one onUp with the same source, and no click to onPress.
    await user.keyboard('[/Space]');
    await expect(args.onUp).toHaveBeenCalledTimes(1);
    await expect(lastPress(args.onUp)).toEqual([
      60,
      expect.objectContaining({ source: 'key:Space', pointerType: 'keyboard' }),
    ]);
    await waitFor(() => expect(c4).not.toHaveAttribute('data-down'));
    await expect(args.onPress).not.toHaveBeenCalled();

    // A key that repeats is still one press.
    await user.keyboard('{Enter>4}');
    await expect(args.onDown).toHaveBeenCalledTimes(2);
    await expect(args.onUp).toHaveBeenCalledTimes(1);
    // The arrows move on while Enter is held: the note it held ends.
    await user.keyboard('{ArrowRight}');
    await expect(keyOf(keys, 61)).toHaveFocus();
    await expect(args.onUp).toHaveBeenCalledTimes(2);
    await expect(lastPress(args.onUp)).toEqual([
      60,
      expect.objectContaining({ source: 'key:Enter' }),
    ]);
    await waitFor(() => expect(c4).not.toHaveAttribute('data-down'));
    await expect(keyOf(keys, 61)).not.toHaveAttribute('data-down');
    await user.keyboard('{/Enter}');
    await expect(args.onDown).toHaveBeenCalledTimes(2);
    await expect(args.onUp).toHaveBeenCalledTimes(2);
    await expect(args.onPress).not.toHaveBeenCalled();

    const report = await axe.run(canvasElement);
    await expect(
      report.violations.map((violation) => `${violation.id}: ${violation.help}`),
    ).toEqual([]);
  },
};

/**
 * The keys in a box narrower than they are. The keyboard opens with its
 * `focusRange` in the middle, shows the scroll hint, and brings the key in
 * `reveal` into view without scrolling further than it must.
 */
export const Scrolling: Story = {
  args: { testId: 'keys', keyLabel: letter, markMiddleC: true, focusRange: { from: 60, to: 64 } },
  render: function Render(args) {
    const [reveal, setReveal] = useState<number | null>(null);
    return (
      <div style={{ width: 320, maxWidth: '100%' }}>
        <Held
          {...args}
          reveal={reveal}
          lit={reveal === null ? [] : [{ midi: reveal, tone: 'primary' }]}
        />
        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem' }}>
          {[48, 67, 84].map((midi) => (
            <button key={midi} type="button" onClick={() => setReveal(midi)}>
              Reveal {letter(midi) ?? midi}
            </button>
          ))}
        </div>
      </div>
    );
  },
  play: async ({ args, canvasElement }) => {
    const user = userEvent.setup();
    const canvas = within(canvasElement);
    const keys = canvas.getByTestId('keys');
    const inView = (midi: number) => {
      const key = keyOf(keys, midi).getBoundingClientRect();
      const box = keys.getBoundingClientRect();
      return key.left >= box.left - 0.5 && key.right <= box.right + 0.5;
    };

    // 22 white keys of at least 44 px do not fit in 320 px.
    await waitFor(() => expect(canvas.getByTestId('keys-scroll-hint')).toBeVisible());
    await expect(args.onOverflowChange).toHaveBeenLastCalledWith(true);
    await expect(keyOf(keys, 60).getBoundingClientRect().width).toBeCloseTo(44, 0);

    // It opened with C4–E4 in the middle of the box.
    const box = keys.getBoundingClientRect();
    const middleOfRange =
      (keyOf(keys, 60).getBoundingClientRect().left +
        keyOf(keys, 64).getBoundingClientRect().right) /
      2;
    await expect(Math.abs(middleOfRange - (box.left + box.width / 2))).toBeLessThan(2);

    // Revealing a far key scrolls it into view with a white key of room.
    await expect(inView(84)).toBe(false);
    await user.click(canvas.getByRole('button', { name: 'Reveal C6' }));
    await waitFor(() => expect(inView(84)).toBe(true));
    await expect(inView(83)).toBe(true);
    await user.click(canvas.getByRole('button', { name: 'Reveal C3' }));
    await waitFor(() => expect(inView(48)).toBe(true));
    await expect(keys.scrollLeft).toBe(0);

    // Tab from the button after the keys lands on the keyboard's one Tab
    // stop. The focused key scrolls into view and shows the focus ring.
    canvas.getByRole('button', { name: 'Reveal C3' }).focus();
    await user.tab({ shift: true });
    await expect(keys.contains(document.activeElement)).toBe(true);
    await user.keyboard('{End}');
    await expect(keyOf(keys, 84)).toHaveFocus();
    await waitFor(() => expect(inView(84)).toBe(true));
    // The ring is 3 px, 1 px off the key's edge, drawn by ::after.
    const c6 = keyOf(keys, 84);
    const ring = getComputedStyle(c6, '::after');
    await expect(ring.outlineStyle).toBe('solid');
    await expect(ring.outlineWidth).toBe('3px');
    await expect(parseFloat(ring.width)).toBeCloseTo(c6.getBoundingClientRect().width + 2, 0);
    await expect(ring.pointerEvents).toBe('none');

    // A focused white key stays below the black keys beside it: the half of
    // A♯5 that lies over B5 is still A♯5's to press.
    await user.keyboard('{ArrowLeft}');
    const b5 = keyOf(keys, 83);
    await expect(b5).toHaveFocus();
    await expect(getComputedStyle(b5, '::after').outlineWidth).toBe('3px');
    const overlap = b5.getBoundingClientRect();
    await expect(document.elementFromPoint(overlap.left + 4, overlap.top + 20)).toBe(
      keyOf(keys, 82),
    );
    // This keyboard does not glide, so a finger still scrolls it sideways.
    await expect(getComputedStyle(keys).touchAction).toBe('manipulation');
  },
};

/**
 * Synth keys: two octaves that share the width there is (`layout="fit"`),
 * small, with `glide`. Hold a key and slide: each key the pointer slides
 * onto is pressed, and the one it left is let go.
 */
export const FitWithGlide: Story = {
  args: { testId: 'keys', from: 48, to: 72, layout: 'fit', size: 'sm', glide: true },
  render: (args) => (
    <div style={{ maxWidth: 520 }}>
      <Held {...args} />
    </div>
  ),
  play: async ({ args, canvasElement }) => {
    const user = userEvent.setup();
    const canvas = within(canvasElement);
    const keys = canvas.getByTestId('keys');

    // All 25 keys fit: nothing to scroll, no hint.
    await expect(keys.querySelectorAll('button')).toHaveLength(25);
    await expect(keys.scrollWidth).toBeLessThanOrEqual(keys.clientWidth + 1);
    await expect(canvas.queryByTestId('keys-scroll-hint')).toBeNull();
    await expect(args.onOverflowChange).toHaveBeenLastCalledWith(false);

    // A finger on a keyboard that glides plays along the keys: the browser
    // may scroll the page up and down with it, and nothing else.
    await expect(keys).toHaveAttribute('data-glide', 'true');
    await expect(getComputedStyle(keys).touchAction).toBe('pan-y');
    await expect(getComputedStyle(keyOf(keys, 48)).touchAction).toBe('pan-y');

    // Hold C3 and slide to D3, over C♯3.
    await user.pointer([
      { keys: '[MouseLeft>]', target: keyOf(keys, 48) },
      { target: keyOf(keys, 50) },
    ]);
    await waitFor(() => expect(lastPress(args.onDown)[0]).toBe(50));
    await waitFor(() => expect(keyOf(keys, 50)).toHaveAttribute('data-down', 'moved'));
    await expect(keyOf(keys, 48)).not.toHaveAttribute('data-down');
    await expect(lastPress(args.onUp)[0]).toBe(48);
    await user.pointer({ keys: '[/MouseLeft]', target: keyOf(keys, 50) });
    await waitFor(() => expect(keyOf(keys, 50)).not.toHaveAttribute('data-down'));
    await expect(lastPress(args.onUp)[0]).toBe(50);
    // A glide is onDown and onUp only.
    await expect(args.onPress).not.toHaveBeenCalled();
  },
};

/**
 * A game that asks for a key listens to `onPress` alone, with no `onDown`.
 * A click presses, on release. A touch that turns into a scroll of the keys
 * makes no click, so panning the keyboard answers nothing.
 */
export const PressOnly: Story = {
  args: { testId: 'keys', from: 60, to: 72, keyLabel: letter, onDown: undefined, onUp: undefined },
  render: function Render(args) {
    const [answer, setAnswer] = useState<number | null>(null);
    return (
      <PianoKeyboard
        {...args}
        lit={answer === null ? [] : [{ midi: answer, tone: answer === 64 ? 'right' : 'wrong' }]}
        onPress={(midi, press) => {
          setAnswer(midi);
          args.onPress?.(midi, press);
        }}
      />
    );
  },
  play: async ({ args, canvasElement }) => {
    const user = userEvent.setup();
    const keys = within(canvasElement).getByTestId('keys');

    // Nothing when the pointer goes down; one press at the click.
    const before = performance.now();
    await user.pointer({ keys: '[MouseLeft>]', target: keyOf(keys, 64) });
    await expect(args.onPress).not.toHaveBeenCalled();
    await user.pointer({ keys: '[/MouseLeft]', target: keyOf(keys, 64) });
    await expect(args.onPress).toHaveBeenCalledTimes(1);
    const [midi, press] = lastPress(args.onPress);
    await expect(midi).toBe(64);
    await expect(press.source).toMatch(/^pointer:\d+$/);
    await expect(press.pointerType).toBe('mouse');
    await expect(press.at).toBeGreaterThanOrEqual(before - 1);
    await waitFor(() => expect(keyOf(keys, 64)).toHaveAttribute('data-lit', 'right'));

    // Enter on the focused key presses it too.
    keyOf(keys, 62).focus();
    await user.keyboard('{Enter}');
    await expect(lastPress(args.onPress)).toEqual([
      62,
      expect.objectContaining({ source: 'key:Enter', pointerType: 'keyboard' }),
    ]);
    await expect(args.onPress).toHaveBeenCalledTimes(2);
  },
};

/**
 * Lit keys in the four tones, a marked range, a held key, and middle C
 * marked, on a light surface and in a `.surface-dark` scope. The piano keeps
 * its white and black keys in both.
 */
export const LitKeys: Story = {
  args: {
    from: 55,
    to: 79,
    keyLabel: letter,
    markMiddleC: true,
    markedRange: { from: 60, to: 67 },
    down: [69],
    lit: [
      { midi: 64, tone: 'right' },
      { midi: 66, tone: 'wrong' },
      { midi: 71, tone: 'primary' },
      { midi: 74, tone: 'accent' },
    ],
  },
  render: (args) => (
    <OnBothSurfaces>
      {(surface) => (
        <PianoKeyboard
          {...args}
          aria-label={`Piano on a ${surface} surface`}
          testId={`keys-${surface}`}
        />
      )}
    </OnBothSurfaces>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const surface of ['light', 'dark']) {
      const keys = canvas.getByTestId(`keys-${surface}`);
      const colour = (midi: number) => getComputedStyle(keyOf(keys, midi)).backgroundColor;
      // Each tone has its own colour, and none is the colour of a plain key.
      const tones = [64, 66, 71, 74].map(colour);
      await expect(new Set(tones).size).toBe(4);
      await expect(tones).not.toContain(colour(62));
      await expect(tones).not.toContain(colour(61));
      await expect(canvas.getByTestId(`keys-${surface}-middle-c`)).toBeVisible();
      // A held key has gone down 3 px.
      await waitFor(() =>
        expect(getComputedStyle(keyOf(keys, 69)).transform).toBe('matrix(1, 0, 0, 1, 0, 3)'),
      );
    }
    // White keys are white and black keys black on both surfaces.
    const white = (surface: string) =>
      getComputedStyle(keyOf(canvas.getByTestId(`keys-${surface}`), 62)).backgroundColor;
    await expect(white('dark')).toBe(white('light'));

    const report = await axe.run(canvasElement);
    await expect(
      report.violations.map((violation) => `${violation.id}: ${violation.help}`),
    ).toEqual([]);
  },
};

/**
 * `still`: held keys darken without moving. The keyboard does the same on its
 * own for a player who asks for reduced motion.
 */
export const Still: Story = {
  args: { testId: 'keys', from: 60, to: 72, still: true, down: [60, 63, 67] },
  play: async ({ canvasElement }) => {
    const key = keyOf(within(canvasElement).getByTestId('keys'), 60);
    await expect(key).toHaveAttribute('data-down', 'still');
    await expect(getComputedStyle(key).transform).toBe('none');
    await waitFor(() => expect(getComputedStyle(key).filter).toBe('brightness(0.85)'));
  },
};

/** Keys named the Norwegian way: B is «H», and B flat is «B». Screen readers read `keyName`; the eye reads `keyLabel`. */
export const NamedByTheApp: Story = {
  args: {
    testId: 'keys',
    from: 60,
    to: 72,
    keyName: (midi) =>
      `${['C', 'Ciss', 'D', 'Diss', 'E', 'F', 'Fiss', 'G', 'Giss', 'A', 'B', 'H'][midi % 12]} ${Math.floor(midi / 12) - 1}`,
    keyLabel: (midi) =>
      isBlackKey(midi) ? null : ['C', '', 'D', '', 'E', 'F', '', 'G', '', 'A', '', 'H'][midi % 12],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('button', { name: 'H 4' })).toHaveAttribute('data-midi', '71');
    await expect(canvas.getByRole('button', { name: 'H 4' })).toHaveAttribute(
      'data-key-name',
      'H 4',
    );
  },
};

/** Disabled: the keys take no presses and no focus. */
export const Disabled: Story = {
  args: { testId: 'keys', from: 60, to: 72, isDisabled: true, keyLabel: letter },
  play: async ({ args, canvasElement }) => {
    const keys = within(canvasElement).getByTestId('keys');
    await userEvent.pointer({ keys: '[MouseLeft]', target: keyOf(keys, 60) });
    await expect(args.onDown).not.toHaveBeenCalled();
    await expect(args.onPress).not.toHaveBeenCalled();
  },
};

/**
 * On a dark instrument panel. The panel is a `.surface-dark` scope that sets
 * the piano tokens itself: darker keys, an accent for the held key and for
 * the mark. No component variant is needed.
 */
export const OnADarkRack: Story = {
  args: {
    testId: 'keys',
    from: 48,
    to: 72,
    layout: 'fit',
    size: 'sm',
    glide: true,
    markMiddleC: true,
    down: [52],
  },
  render: (args) => (
    <div
      className="surface-dark"
      style={
        {
          ...panel,
          maxWidth: 560,
          background: 'var(--color-primary-950)',
          '--piano-white': 'var(--color-neutral-200)',
          '--piano-black': 'var(--color-neutral-950)',
          '--piano-border': 'var(--color-neutral-700)',
          '--piano-down': 'var(--accent)',
          '--piano-mark': 'var(--accent)',
        } as CSSProperties
      }
    >
      <Held {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const keys = within(canvasElement).getByTestId('keys');
    const probe = document.createElement('div');
    probe.style.background = 'var(--color-neutral-200)';
    keys.append(probe);
    const expected = getComputedStyle(probe).backgroundColor;
    probe.remove();
    await expect(getComputedStyle(keyOf(keys, 50)).backgroundColor).toBe(expected);
  },
};
