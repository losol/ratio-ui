// @eventuras/ratio-ui-music · presentational music controls for ratio-ui
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

// @vitest-environment jsdom

import {
  act,
  cleanup,
  createEvent,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { MusicPress } from '../core';

import { PianoKeyboard, type PianoKeyboardProps } from './PianoKeyboard';

// jsdom lays nothing out, so each test says how wide the box and the keys
// are. The default is the keyboard of the scroll maths' own tests: 22 white
// keys of 44 px (C3 to C6) in a box that shows 280 px, with the 4 px of room
// the box keeps around the keys.
const ROOM = 4;
let sizes = { strip: 22 * 44, client: 280 };
const scrollLefts = new WeakMap<Element, number>();
let scrollWrites = 0;

const isBox = (element: Element) => element.classList.contains('ratio-piano');
const isStrip = (element: Element) => element.classList.contains('ratio-piano__keys');

function mockLayout() {
  const define = (
    name: string,
    get: (this: HTMLElement) => number,
    set?: (this: HTMLElement, value: number) => void,
  ) => Object.defineProperty(HTMLElement.prototype, name, { configurable: true, get, set });
  define('scrollWidth', function () {
    return isBox(this) ? Math.max(sizes.strip + 2 * ROOM, sizes.client) : 0;
  });
  define('clientWidth', function () {
    return isBox(this) ? sizes.client : 0;
  });
  define('offsetLeft', function () {
    return isStrip(this) ? ROOM : 0;
  });
  define('offsetWidth', function () {
    return isStrip(this) ? sizes.strip : 0;
  });
  define(
    'scrollLeft',
    function () {
      return scrollLefts.get(this) ?? 0;
    },
    function (value) {
      scrollWrites += 1;
      scrollLefts.set(this, value);
    },
  );
}

/** The ResizeObserver callbacks of the keyboards on the page. */
let resizeCallbacks: (() => void)[] = [];
class ResizeObserverStub {
  private readonly callback: () => void;
  constructor(callback: () => void) {
    this.callback = callback;
    resizeCallbacks.push(callback);
  }
  observe() {}
  unobserve() {}
  disconnect() {
    resizeCallbacks = resizeCallbacks.filter((callback) => callback !== this.callback);
  }
}

/** The box or the keys changed size. */
function resize(next: Partial<typeof sizes>) {
  sizes = { ...sizes, ...next };
  act(() => {
    for (const callback of resizeCallbacks) callback();
  });
}

beforeEach(() => {
  sizes = { strip: 22 * 44, client: 280 };
  scrollWrites = 0;
  resizeCallbacks = [];
  mockLayout();
  vi.stubGlobal('ResizeObserver', ResizeObserverStub);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const C3 = 48;
const C4 = 60;
const C6 = 84;

function renderKeys(props: Partial<PianoKeyboardProps> = {}) {
  return render(<PianoKeyboard aria-label="Piano" from={C3} to={C6} testId="keys" {...props} />);
}

const box = () => screen.getByTestId('keys');
const key = (midi: number) => {
  const element = box().querySelector<HTMLButtonElement>(`[data-midi="${midi}"]`);
  if (!element) throw new Error(`No key ${midi}`);
  return element;
};

type PointerInit = {
  pointerId?: number;
  pointerType?: string;
  button?: number;
  buttons?: number;
  timeStamp?: number;
};

/** Fire a pointer event that carries its own time, as a real one does. */
function pointer(
  type: 'pointerDown' | 'pointerUp' | 'pointerCancel' | 'pointerOut' | 'pointerOver',
  midi: number,
  init: PointerInit = {},
) {
  const { timeStamp, ...rest } = init;
  const event = createEvent[type](key(midi), {
    pointerId: 1,
    pointerType: 'mouse',
    button: 0,
    buttons: 1,
    ...rest,
  });
  if (timeStamp !== undefined) Object.defineProperty(event, 'timeStamp', { value: timeStamp });
  fireEvent(key(midi), event);
}

describe('PianoKeyboard rendering', () => {
  it('is a named group of buttons, one for each key', () => {
    renderKeys({ from: C4, to: 72 });
    const group = screen.getByRole('group', { name: 'Piano' });
    const buttons = within(group).getAllByRole('button');
    expect(buttons).toHaveLength(13);
    expect(buttons.every((button) => button.getAttribute('type') === 'button')).toBe(true);
    expect(buttons.map((button) => Number(button.dataset.midi))).toEqual(
      Array.from({ length: 13 }, (_, i) => C4 + i),
    );
  });

  it('names the keys in English unless the app names them', () => {
    const { rerender } = renderKeys({ from: C4, to: 72 });
    expect(key(60).getAttribute('aria-label')).toBe('C4');
    expect(key(61).getAttribute('aria-label')).toBe('C sharp 4');
    expect(key(71).dataset.keyName).toBe('B4');

    rerender(
      <PianoKeyboard
        aria-label="Piano"
        from={C4}
        to={72}
        testId="keys"
        keyName={(midi) => (midi === 71 ? 'H' : `n${midi}`)}
      />,
    );
    expect(screen.getByRole('button', { name: 'H' })).toBe(key(71));
    expect(key(71).dataset.keyName).toBe('H');
  });

  it('shows key labels to the eye only', () => {
    renderKeys({ from: C4, to: 64, keyLabel: (midi) => (midi === 60 ? 'do' : null) });
    const label = within(key(60)).getByText('do');
    expect(label.getAttribute('aria-hidden')).toBe('true');
    expect(key(60).getAttribute('aria-label')).toBe('C4');
    expect(key(62).textContent).toBe('');
  });

  it('places the keys as pianoLayout does', () => {
    renderKeys({ from: C4, to: 64 }); // three white keys
    expect(key(60).style.left).toBe('0%');
    expect(parseFloat(key(60).style.width)).toBeCloseTo(100 / 3);
    expect(parseFloat(key(61).style.left)).toBeCloseTo((0.7 / 3) * 100);
    expect(parseFloat(key(61).style.width)).toBeCloseTo((0.6 / 3) * 100);
    expect(key(61).dataset.black).toBe('true');
    expect(key(60).dataset.black).toBeUndefined();
    expect(box().style.getPropertyValue('--piano-whites')).toBe('3');
  });

  it('grows a range on black keys to the white keys outside it', () => {
    renderKeys({ from: 61, to: 70 });
    expect(within(box()).getAllByRole('button')).toHaveLength(12);
    expect(key(60).style.left).toBe('0%');
    expect(key(71)).toBeTruthy();
  });

  it('marks lit and held keys in the markup, and never with aria-pressed', () => {
    renderKeys({
      from: C4,
      to: 72,
      down: [60, 64],
      lit: [
        { midi: 62, tone: 'right' },
        { midi: 63, tone: 'wrong' },
        { midi: 65, tone: 'primary' },
        { midi: 67, tone: 'accent' },
      ],
    });
    expect(key(60).dataset.down).toBe('moved');
    expect(key(64).dataset.down).toBe('moved');
    expect(key(61).dataset.down).toBeUndefined();
    expect([62, 63, 65, 67].map((midi) => key(midi).dataset.lit)).toEqual([
      'right',
      'wrong',
      'primary',
      'accent',
    ]);
    expect(key(60).dataset.lit).toBeUndefined();
    expect(box().querySelector('[aria-pressed]')).toBeNull();
  });

  it('holds keys still when asked to', () => {
    renderKeys({ from: C4, to: 72, down: new Set([60]), still: true });
    expect(key(60).dataset.down).toBe('still');
  });

  it('marks middle C and a marked range', () => {
    const { rerender } = renderKeys({ from: C4, to: 72 });
    expect(screen.queryByTestId('keys-middle-c')).toBeNull();

    rerender(
      <PianoKeyboard
        aria-label="Piano"
        from={C4}
        to={72}
        testId="keys"
        markMiddleC
        markedRange={{ from: 64, to: 67 }}
      />,
    );
    const dot = screen.getByTestId('keys-middle-c');
    expect(key(60).contains(dot)).toBe(true);
    expect(dot.getAttribute('aria-hidden')).toBe('true');
    expect([63, 64, 65, 66, 67, 68].map((midi) => key(midi).dataset.marked)).toEqual([
      undefined,
      'true',
      'true',
      'true',
      'true',
      undefined,
    ]);
  });

  it('puts className and testId on the box that scrolls', () => {
    renderKeys({ className: 'my-keys', layout: 'fit', size: 'sm' });
    expect(box().classList.contains('ratio-piano')).toBe(true);
    expect(box().classList.contains('my-keys')).toBe(true);
    expect(box().getAttribute('role')).toBe('group');
    expect(box().dataset.layout).toBe('fit');
    expect(box().dataset.size).toBe('sm');
    expect(box().firstElementChild?.classList.contains('ratio-piano__keys')).toBe(true);
  });

  it('hands the key widths to the stylesheet', () => {
    const { rerender } = renderKeys();
    expect(box().style.getPropertyValue('--piano-key-min')).toBe('44px');
    expect(box().style.getPropertyValue('--piano-key-max')).toBe('72px');
    expect(box().dataset.layout).toBe('playable');
    rerender(
      <PianoKeyboard aria-label="Piano" from={C3} to={C6} testId="keys" keyWidth={{ min: 30 }} />,
    );
    expect(box().style.getPropertyValue('--piano-key-min')).toBe('30px');
    expect(box().style.getPropertyValue('--piano-key-max')).toBe('72px');
  });

  it('disables every key', () => {
    renderKeys({ from: C4, to: 64, isDisabled: true });
    expect(
      within(box())
        .getAllByRole('button')
        .every((button) => (button as HTMLButtonElement).disabled),
    ).toBe(true);
    expect(box().dataset.disabled).toBe('true');
  });
});

describe('PianoKeyboard overflow', () => {
  it('shows the hint and reports it while the keys do not fit', () => {
    const onOverflowChange = vi.fn();
    renderKeys({ onOverflowChange });
    expect(screen.getByTestId('keys-scroll-hint').textContent).toBe('Scroll for more keys');
    expect(box().dataset.overflowing).toBe('true');
    expect(onOverflowChange.mock.calls).toEqual([[true]]);
  });

  it('takes the words of the hint from labels', () => {
    renderKeys({ labels: { scrollHint: 'Bla for flere tangenter' } });
    expect(screen.getByTestId('keys-scroll-hint').textContent).toBe('Bla for flere tangenter');
  });

  it('shows no hint while the keys fit', () => {
    sizes = { strip: 600, client: 800 };
    const onOverflowChange = vi.fn();
    renderKeys({ onOverflowChange });
    expect(screen.queryByTestId('keys-scroll-hint')).toBeNull();
    expect(box().dataset.overflowing).toBeUndefined();
    expect(onOverflowChange.mock.calls).toEqual([[false]]);
  });

  it('does not count one px of rounding as overflow', () => {
    sizes = { strip: 281 - 2 * ROOM, client: 280 }; // scrollWidth 281
    renderKeys();
    expect(screen.queryByTestId('keys-scroll-hint')).toBeNull();
    resize({ strip: 282 - 2 * ROOM }); // scrollWidth 282
    expect(screen.getByTestId('keys-scroll-hint')).toBeTruthy();
  });

  it('measures again when the box is resized', () => {
    const onOverflowChange = vi.fn();
    renderKeys({ onOverflowChange });
    expect(screen.getByTestId('keys-scroll-hint')).toBeTruthy();

    resize({ client: 1200 });
    expect(screen.queryByTestId('keys-scroll-hint')).toBeNull();
    resize({ client: 300 });
    expect(screen.getByTestId('keys-scroll-hint')).toBeTruthy();
    expect(onOverflowChange.mock.calls).toEqual([[true], [false], [true]]);
  });

  it('stops observing when it unmounts', () => {
    const { unmount } = renderKeys();
    expect(resizeCallbacks).toHaveLength(1);
    unmount();
    expect(resizeCallbacks).toHaveLength(0);
  });

  it('measures once where there is no ResizeObserver', () => {
    vi.stubGlobal('ResizeObserver', undefined);
    expect(() => renderKeys()).not.toThrow();
    expect(screen.getByTestId('keys-scroll-hint')).toBeTruthy();
  });
});

describe('PianoKeyboard scrolling', () => {
  // Content: 4 px of room, 968 px of keys, 4 px of room. Furthest scroll: 696.
  it('opens on its lowest keys without a focus range, and goes back to them when the range changes', () => {
    const { rerender } = renderKeys();
    expect(box().scrollLeft).toBe(0);
    box().scrollLeft = 300;
    rerender(<PianoKeyboard aria-label="Piano" from={C3} to={72} testId="keys" />);
    expect(box().scrollLeft).toBe(0);
  });

  it('opens with the focus range in the middle', () => {
    // C4 to E4: white keys 7 to 9, 312 px to 444 px, centre 378 px.
    renderKeys({ focusRange: { from: C4, to: 64 } });
    expect(box().scrollLeft).toBeCloseTo(378 - 140);
  });

  it('shows a focus range wider than the box from its start', () => {
    // C4 to C5: eight white keys, 352 px, from 312 px.
    renderKeys({ focusRange: { from: C4, to: 72 } });
    expect(box().scrollLeft).toBeCloseTo(312);
  });

  it('never scrolls past the end', () => {
    renderKeys({ focusRange: { from: 81, to: C6 } });
    expect(box().scrollLeft).toBe(696);
  });

  it('centres again when the range changes', () => {
    const { rerender } = renderKeys({ focusRange: { from: C4, to: 64 } });
    box().scrollLeft = 0;
    rerender(
      <PianoKeyboard
        aria-label="Piano"
        from={C3}
        to={C6}
        testId="keys"
        focusRange={{ from: 72, to: 76 }}
      />,
    );
    // C5 to E5: white keys 14 to 16, 620 px to 752 px, centre 686 px.
    expect(box().scrollLeft).toBeCloseTo(686 - 140);
  });

  it('stays where the player scrolled to when nothing about the range changes', () => {
    const { rerender } = renderKeys({ focusRange: { from: C4, to: 64 } });
    box().scrollLeft = 17;
    rerender(
      <PianoKeyboard
        aria-label="Piano"
        from={C3}
        to={C6}
        testId="keys"
        focusRange={{ from: C4, to: 64 }}
        down={[60]}
      />,
    );
    expect(box().scrollLeft).toBe(17);
  });

  it('brings a revealed key into view with a white key of room, moving no further than it must', () => {
    const { rerender } = renderKeys();
    // G5 is white key 18. With a key on each side: 752 px to 884 px.
    rerender(<PianoKeyboard aria-label="Piano" from={C3} to={C6} testId="keys" reveal={79} />);
    expect(box().scrollLeft).toBeCloseTo(884 - 280);
    // D5 is white key 15. With a key on each side: 620 px to 752 px.
    rerender(<PianoKeyboard aria-label="Piano" from={C3} to={C6} testId="keys" reveal={74} />);
    expect(box().scrollLeft).toBeCloseTo(604); // already in view
    // E3 is white key 2. With a key on each side: 48 px to 180 px.
    rerender(<PianoKeyboard aria-label="Piano" from={C3} to={C6} testId="keys" reveal={52} />);
    expect(box().scrollLeft).toBeCloseTo(48);
  });

  it('ignores a key to reveal that is not on the keyboard', () => {
    renderKeys({ reveal: 20 });
    expect(box().scrollLeft).toBe(0);
  });

  it('scrolls the focused key into view', () => {
    renderKeys();
    act(() => key(C6).focus());
    // C6 is the last white key: the box scrolls to its very end, 976 px.
    expect(box().scrollLeft).toBeCloseTo(976 - 280);
  });

  it('leaves scrollLeft alone while the keys fit', () => {
    sizes = { strip: 600, client: 800 };
    const { rerender } = renderKeys({ focusRange: { from: C4, to: 64 } });
    rerender(
      <PianoKeyboard
        aria-label="Piano"
        from={C3}
        to={C6}
        testId="keys"
        focusRange={{ from: 72, to: 76 }}
        reveal={79}
      />,
    );
    act(() => key(C6).focus());
    expect(scrollWrites).toBe(0);
  });
});

describe('PianoKeyboard keyboard', () => {
  it('is one Tab stop', () => {
    renderKeys({ from: C4, to: 72 });
    const stops = within(box())
      .getAllByRole('button')
      .filter((button) => button.tabIndex === 0);
    expect(stops).toEqual([key(60)]);
  });

  it('starts the Tab stop on the focus range', () => {
    renderKeys({ focusRange: { from: 64, to: 67 } });
    expect(
      within(box())
        .getAllByRole('button')
        .filter((button) => button.tabIndex === 0),
    ).toEqual([key(64)]);
  });

  it('moves through the keys in pitch order with the arrows, and to the ends with Home and End', () => {
    renderKeys({ from: C4, to: 72 });
    act(() => key(60).focus());
    fireEvent.keyDown(key(60), { key: 'ArrowRight' });
    expect(document.activeElement).toBe(key(61)); // the black key comes next
    fireEvent.keyDown(key(61), { key: 'ArrowRight' });
    expect(document.activeElement).toBe(key(62));
    fireEvent.keyDown(key(62), { key: 'ArrowLeft' });
    expect(document.activeElement).toBe(key(61));
    fireEvent.keyDown(key(61), { key: 'End' });
    expect(document.activeElement).toBe(key(72));
    fireEvent.keyDown(key(72), { key: 'ArrowRight' });
    expect(document.activeElement).toBe(key(72)); // no wrapping
    fireEvent.keyDown(key(72), { key: 'Home' });
    expect(document.activeElement).toBe(key(60));
    fireEvent.keyDown(key(60), { key: 'ArrowLeft' });
    expect(document.activeElement).toBe(key(60));
  });

  it('moves the Tab stop with the focus', () => {
    renderKeys({ from: C4, to: 72 });
    act(() => key(60).focus());
    fireEvent.keyDown(key(60), { key: 'End' });
    expect(
      within(box())
        .getAllByRole('button')
        .filter((button) => button.tabIndex === 0),
    ).toEqual([key(72)]);
  });

  it('without onDown, presses the focused key on Enter or Space, through the click they make', () => {
    const onPress = vi.fn<(midi: number, press: MusicPress) => void>();
    renderKeys({ from: C4, to: 72, onPress });
    const at = performance.now() - 20;

    fireEvent.keyDown(key(64), { key: 'Enter', code: 'Enter' });
    const click = createEvent.click(key(64), { detail: 0 });
    Object.defineProperty(click, 'timeStamp', { value: at });
    fireEvent(key(64), click);
    expect(onPress).toHaveBeenLastCalledWith(64, {
      at,
      source: 'key:Enter',
      pointerType: 'keyboard',
    });

    fireEvent.keyDown(key(65), { key: ' ', code: 'Space' });
    fireEvent.click(key(65), { detail: 0 });
    expect(onPress.mock.lastCall?.[0]).toBe(65);
    expect(onPress.mock.lastCall?.[1].source).toBe('key:Space');
    expect(onPress).toHaveBeenCalledTimes(2);
  });

  it('stops a held Enter from pressing again and again', () => {
    renderKeys({ from: C4, to: 72 });
    const first = createEvent.keyDown(key(60), { key: 'Enter', code: 'Enter' });
    fireEvent(key(60), first);
    expect(first.defaultPrevented).toBe(false);
    const repeat = createEvent.keyDown(key(60), { key: 'Enter', code: 'Enter', repeat: true });
    fireEvent(key(60), repeat);
    expect(repeat.defaultPrevented).toBe(true);
  });
});

// https://www.w3.org/WAI/ARIA/apg/patterns/button/ : Enter and Space press a
// button. Here they hold the key for as long as they are held, as Pad does.
describe('PianoKeyboard keys held with Enter and Space', () => {
  const handlers = () => ({
    onPress: vi.fn<(midi: number, press: MusicPress) => void>(),
    onDown: vi.fn<(midi: number, press: MusicPress) => void>(),
    onUp: vi.fn<(midi: number, press: MusicPress) => void>(),
  });

  type KeyInit = { key: 'Enter' | ' '; code?: string; repeat?: boolean; timeStamp?: number };
  const ENTER = { key: 'Enter', code: 'Enter' } as const;
  const SPACE = { key: ' ', code: 'Space' } as const;

  /** Fire a keydown or keyup that carries its own time, and hand it back. */
  function press(type: 'keyDown' | 'keyUp', midi: number, init: KeyInit) {
    const { timeStamp, ...rest } = init;
    const event = createEvent[type](key(midi), rest);
    if (timeStamp !== undefined) Object.defineProperty(event, 'timeStamp', { value: timeStamp });
    fireEvent(key(midi), event);
    return event;
  }

  it('reports one onDown when the key goes down and one onUp when it comes up, each with its own time', () => {
    const on = handlers();
    renderKeys({ from: C4, to: 72, ...on });
    act(() => key(64).focus());
    const down = performance.now() - 40;
    const up = performance.now() - 5;

    const keydown = press('keyDown', 64, { ...ENTER, timeStamp: down });
    expect(on.onDown.mock.calls).toEqual([
      [64, { at: down, source: 'key:Enter', pointerType: 'keyboard' }],
    ]);
    expect(on.onUp).not.toHaveBeenCalled();
    // No click follows, so the press is not reported twice.
    expect(keydown.defaultPrevented).toBe(true);

    const keyup = press('keyUp', 64, { ...ENTER, timeStamp: up });
    expect(on.onUp.mock.calls).toEqual([
      [64, { at: up, source: 'key:Enter', pointerType: 'keyboard' }],
    ]);
    expect(keyup.defaultPrevented).toBe(true);
    expect(on.onDown).toHaveBeenCalledTimes(1);
    expect(on.onPress).not.toHaveBeenCalled();
  });

  it('holds with Space just as with Enter', () => {
    const on = handlers();
    renderKeys({ from: C4, to: 72, ...on });
    act(() => key(62).focus());
    press('keyDown', 62, SPACE);
    press('keyUp', 62, SPACE);
    expect(on.onDown.mock.calls.map(([midi, { source }]) => [midi, source])).toEqual([
      [62, 'key:Space'],
    ]);
    expect(on.onUp.mock.calls.map(([midi, { source }]) => [midi, source])).toEqual([
      [62, 'key:Space'],
    ]);
    expect(on.onPress).not.toHaveBeenCalled();
  });

  it('names the key from `key` where the browser gives no `code`', () => {
    const on = handlers();
    renderKeys({ from: C4, to: 72, ...on });
    press('keyDown', 60, { key: ' ' });
    press('keyUp', 60, { key: ' ' });
    expect(on.onDown.mock.lastCall?.[1].source).toBe('key:Space');
    expect(on.onUp.mock.lastCall?.[1].source).toBe('key:Space');
  });

  it('ignores the repeats of a held key, and a second keydown with no keyup between', () => {
    const on = handlers();
    renderKeys({ from: C4, to: 72, ...on });
    press('keyDown', 60, ENTER);
    const repeat = press('keyDown', 60, { ...ENTER, repeat: true });
    expect(repeat.defaultPrevented).toBe(true);
    press('keyDown', 60, { ...ENTER, repeat: true });
    press('keyDown', 60, ENTER);
    expect(on.onDown).toHaveBeenCalledTimes(1);
    press('keyUp', 60, ENTER);
    // A keyup with nothing held is not another release.
    press('keyUp', 60, ENTER);
    expect(on.onUp).toHaveBeenCalledTimes(1);
  });

  it('makes no onPress, and no second onDown, from a click that slips through', () => {
    const on = handlers();
    renderKeys({ from: C4, to: 72, ...on });
    press('keyDown', 60, ENTER);
    fireEvent.click(key(60), { detail: 0 });
    press('keyUp', 60, ENTER);
    expect(on.onDown).toHaveBeenCalledTimes(1);
    expect(on.onUp).toHaveBeenCalledTimes(1);
    expect(on.onPress).not.toHaveBeenCalled();
  });

  it('holds the key down with Enter and Space as two presses, each with its own source', () => {
    const on = handlers();
    renderKeys({ from: C4, to: 72, ...on });
    press('keyDown', 60, ENTER);
    press('keyDown', 60, SPACE);
    press('keyUp', 60, ENTER);
    expect(key(60).dataset.down).toBe('moved');
    press('keyUp', 60, SPACE);
    expect(key(60).dataset.down).toBeUndefined();
    expect(on.onDown.mock.calls.map(([, { source }]) => source)).toEqual([
      'key:Enter',
      'key:Space',
    ]);
    expect(on.onUp.mock.calls.map(([, { source }]) => source)).toEqual(['key:Enter', 'key:Space']);
  });

  it('shows the key down while it is held, as a pointer press the app marks `down` does', () => {
    const on = handlers();
    renderKeys({ from: C4, to: 72, ...on });
    press('keyDown', 64, SPACE);
    expect(key(64).dataset.down).toBe('moved');
    expect(key(62).dataset.down).toBeUndefined();
    press('keyUp', 64, SPACE);
    expect(key(64).dataset.down).toBeUndefined();
  });

  it('shows a held key still when asked to', () => {
    renderKeys({ from: C4, to: 72, still: true, onDown: vi.fn() });
    press('keyDown', 64, SPACE);
    expect(key(64).dataset.down).toBe('still');
  });

  it('lets go of the held key when the arrows move focus on, and not again on the keyup', () => {
    const on = handlers();
    renderKeys({ from: C4, to: 72, ...on });
    act(() => key(60).focus());
    press('keyDown', 60, SPACE);
    vi.spyOn(performance, 'now').mockReturnValue(1234);
    fireEvent.keyDown(key(60), { key: 'ArrowRight' });
    expect(document.activeElement).toBe(key(61));
    expect(on.onUp.mock.calls).toEqual([
      [60, { at: 1234, source: 'key:Space', pointerType: 'keyboard' }],
    ]);
    expect(key(60).dataset.down).toBeUndefined();
    // Space is still down, now on C sharp 4: it repeats and comes up there.
    press('keyDown', 61, { ...SPACE, repeat: true });
    press('keyUp', 61, SPACE);
    expect(on.onDown).toHaveBeenCalledTimes(1);
    expect(on.onUp).toHaveBeenCalledTimes(1);
    expect(key(61).dataset.down).toBeUndefined();
  });

  it('lets go of the held key when focus leaves the keyboard', () => {
    const on = handlers();
    renderKeys({ from: C4, to: 72, ...on });
    act(() => key(60).focus());
    press('keyDown', 60, ENTER);
    act(() => key(60).blur());
    expect(on.onUp.mock.calls.map(([midi, { source }]) => [midi, source])).toEqual([
      [60, 'key:Enter'],
    ]);
  });

  it('lets go of the held key when the window loses focus or the page is hidden', () => {
    const on = handlers();
    renderKeys({ from: C4, to: 72, ...on });
    press('keyDown', 60, ENTER);
    vi.spyOn(performance, 'now').mockReturnValue(4321);
    fireEvent.blur(window);
    expect(on.onUp.mock.calls).toEqual([
      [60, { at: 4321, source: 'key:Enter', pointerType: 'keyboard' }],
    ]);
    expect(key(60).dataset.down).toBeUndefined();

    press('keyDown', 62, SPACE);
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
    fireEvent(document, new Event('visibilitychange'));
    expect(on.onUp.mock.calls.map(([midi, { source }]) => [midi, source])).toEqual([
      [60, 'key:Enter'],
      [62, 'key:Space'],
    ]);
    // …and only once.
    press('keyUp', 62, SPACE);
    expect(on.onUp).toHaveBeenCalledTimes(2);
  });

  it('lets go of the held key when it unmounts', () => {
    const on = handlers();
    const { unmount } = renderKeys({ from: C4, to: 72, ...on });
    press('keyDown', 60, SPACE);
    vi.spyOn(performance, 'now').mockReturnValue(99);
    unmount();
    expect(on.onUp.mock.calls).toEqual([
      [60, { at: 99, source: 'key:Space', pointerType: 'keyboard' }],
    ]);
  });

  it('lets go of the held key when it leaves the keyboard because the range changed', () => {
    const on = handlers();
    const { rerender } = renderKeys({ from: C4, to: 72, ...on });
    press('keyDown', 60, SPACE);
    rerender(<PianoKeyboard aria-label="Piano" from={62} to={72} testId="keys" {...on} />);
    expect(on.onUp.mock.calls.map(([midi, { source }]) => [midi, source])).toEqual([
      [60, 'key:Space'],
    ]);
  });

  it('lets go of the held key when the keyboard is disabled, and takes no keys while disabled', () => {
    const on = handlers();
    const { rerender } = renderKeys({ from: C4, to: 72, ...on });
    press('keyDown', 60, SPACE);
    vi.spyOn(performance, 'now').mockReturnValue(55);
    rerender(
      <PianoKeyboard aria-label="Piano" from={C4} to={72} testId="keys" {...on} isDisabled />,
    );
    expect(on.onUp.mock.calls).toEqual([
      [60, { at: 55, source: 'key:Space', pointerType: 'keyboard' }],
    ]);
    expect(key(60).dataset.down).toBeUndefined();

    press('keyDown', 62, ENTER);
    press('keyUp', 62, ENTER);
    expect(on.onDown).toHaveBeenCalledTimes(1);
    expect(on.onUp).toHaveBeenCalledTimes(1);
  });

  it('reports a click from assistive technology as a press and its release at once', () => {
    const on = handlers();
    renderKeys({ from: C4, to: 72, ...on });
    const at = performance.now() - 8;
    const click = createEvent.click(key(65), { detail: 0 });
    Object.defineProperty(click, 'timeStamp', { value: at });
    fireEvent(key(65), click);
    const expected = { at, source: 'key:Click', pointerType: 'keyboard' };
    expect(on.onDown.mock.calls).toEqual([[65, expected]]);
    expect(on.onUp.mock.calls).toEqual([[65, expected]]);
    expect(on.onPress).not.toHaveBeenCalled();
    expect(key(65).dataset.down).toBeUndefined();
  });

  it('without onDown, still shows the key down and reports its release, and onPress comes from the click', () => {
    const onPress = vi.fn<(midi: number, press: MusicPress) => void>();
    const onUp = vi.fn<(midi: number, press: MusicPress) => void>();
    renderKeys({ from: C4, to: 72, onPress, onUp });
    const keydown = press('keyDown', 64, SPACE);
    expect(keydown.defaultPrevented).toBe(false);
    expect(key(64).dataset.down).toBe('moved');
    const keyup = press('keyUp', 64, SPACE);
    expect(keyup.defaultPrevented).toBe(false);
    expect(onUp.mock.calls.map(([midi, { source }]) => [midi, source])).toEqual([
      [64, 'key:Space'],
    ]);
    // The browser's click after the keyup is the press.
    fireEvent.click(key(64), { detail: 0 });
    expect(onPress.mock.calls.map(([midi, { source }]) => [midi, source])).toEqual([
      [64, 'key:Space'],
    ]);
  });
});

describe('PianoKeyboard presses', () => {
  const handlers = () => ({
    onPress: vi.fn<(midi: number, press: MusicPress) => void>(),
    onDown: vi.fn<(midi: number, press: MusicPress) => void>(),
    onUp: vi.fn<(midi: number, press: MusicPress) => void>(),
  });

  it('reports the key to onDown when the pointer goes down, with the time of the event, and not to onPress', () => {
    const on = handlers();
    renderKeys({ ...on });
    const at = performance.now() - 35;
    pointer('pointerDown', 60, { pointerId: 7, pointerType: 'touch', timeStamp: at });
    expect(on.onDown.mock.calls).toEqual([[60, { at, source: 'pointer:7', pointerType: 'touch' }]]);
    expect(on.onPress).not.toHaveBeenCalled();
    expect(on.onUp).not.toHaveBeenCalled();
  });

  it('with onDown, leaves the click of a pointer to onDown', () => {
    const on = handlers();
    renderKeys({ ...on });
    pointer('pointerDown', 60);
    pointer('pointerUp', 60, { buttons: 0 });
    fireEvent.click(key(60), { detail: 1 });
    expect(on.onDown).toHaveBeenCalledTimes(1);
    expect(on.onPress).not.toHaveBeenCalled();
  });

  it('without onDown, reports the click of a pointer to onPress, once, with the pointer as its source', () => {
    const onPress = vi.fn<(midi: number, press: MusicPress) => void>();
    renderKeys({ onPress });
    const at = performance.now() - 12;
    pointer('pointerDown', 60, { pointerId: 5, pointerType: 'touch' });
    expect(onPress).not.toHaveBeenCalled(); // nothing until the click
    pointer('pointerUp', 60, { pointerId: 5, pointerType: 'touch', buttons: 0 });
    const click = new PointerEvent('click', {
      bubbles: true,
      cancelable: true,
      detail: 1,
      pointerId: 5,
      pointerType: 'touch',
    });
    Object.defineProperty(click, 'timeStamp', { value: at });
    fireEvent(key(60), click);
    expect(onPress.mock.calls).toEqual([[60, { at, source: 'pointer:5', pointerType: 'touch' }]]);
  });

  it('names the last pointer that went down on the key when the click does not say which it was', () => {
    const onPress = vi.fn<(midi: number, press: MusicPress) => void>();
    renderKeys({ onPress });
    pointer('pointerDown', 60, { pointerId: 8, pointerType: 'pen' });
    pointer('pointerUp', 60, { pointerId: 8, pointerType: 'pen', buttons: 0 });
    fireEvent(key(60), new MouseEvent('click', { bubbles: true, detail: 1 }));
    expect(onPress.mock.lastCall?.[1]).toMatchObject({ source: 'pointer:8', pointerType: 'pen' });
    // A click with no pointer down before it at all.
    fireEvent(key(62), new MouseEvent('click', { bubbles: true, detail: 1 }));
    expect(onPress.mock.lastCall).toEqual([
      62,
      expect.objectContaining({ source: 'pointer:1', pointerType: 'mouse' }),
    ]);
  });

  it('presses nothing when a touch turns into a scroll of the keys', () => {
    // The browser cancels the pointer when it takes the touch for a pan, and
    // no click follows.
    const onPress = vi.fn();
    renderKeys({ onPress });
    pointer('pointerDown', 60, { pointerId: 5, pointerType: 'touch' });
    pointer('pointerCancel', 60, { pointerId: 5, pointerType: 'touch', buttons: 0 });
    expect(onPress).not.toHaveBeenCalled();
  });

  it('reports the release with its own time and the same source', () => {
    const on = handlers();
    renderKeys({ ...on });
    const at = performance.now() - 5;
    pointer('pointerDown', 60, { pointerId: 7, pointerType: 'pen' });
    pointer('pointerUp', 60, { pointerId: 7, pointerType: 'pen', buttons: 0, timeStamp: at });
    expect(on.onUp.mock.calls).toEqual([[60, { at, source: 'pointer:7', pointerType: 'pen' }]]);
  });

  it('takes the primary button only', () => {
    const on = handlers();
    renderKeys({ ...on });
    pointer('pointerDown', 60, { button: 2, buttons: 2 });
    pointer('pointerDown', 60, { button: 1, buttons: 4 });
    pointer('pointerUp', 60, { button: 2, buttons: 0 });
    expect(on.onDown).not.toHaveBeenCalled();
    expect(on.onPress).not.toHaveBeenCalled();
    expect(on.onUp).not.toHaveBeenCalled();
  });

  it('keeps each pointer to its own key', () => {
    const on = handlers();
    renderKeys({ ...on });
    pointer('pointerDown', 60, { pointerId: 1, pointerType: 'touch' });
    pointer('pointerDown', 64, { pointerId: 2, pointerType: 'touch' });
    // Pointer 2 lifting over the key pointer 1 holds lets go of nothing.
    pointer('pointerUp', 60, { pointerId: 2, pointerType: 'touch', buttons: 0 });
    expect(on.onUp).not.toHaveBeenCalled();
    pointer('pointerUp', 64, { pointerId: 2, pointerType: 'touch', buttons: 0 });
    expect(on.onUp.mock.calls.map(([midi, press]) => [midi, press.source])).toEqual([
      [64, 'pointer:2'],
    ]);
    pointer('pointerUp', 60, { pointerId: 1, pointerType: 'touch', buttons: 0 });
    expect(on.onUp.mock.calls.map(([midi, press]) => [midi, press.source])).toEqual([
      [64, 'pointer:2'],
      [60, 'pointer:1'],
    ]);
  });

  it('lets go once, whichever of up, cancel and leave comes first', () => {
    const on = handlers();
    renderKeys({ ...on });
    pointer('pointerDown', 60);
    pointer('pointerCancel', 60);
    pointer('pointerUp', 60, { buttons: 0 });
    expect(on.onUp).toHaveBeenCalledTimes(1);

    pointer('pointerDown', 62);
    pointer('pointerOut', 62); // React's pointerleave
    pointer('pointerUp', 62, { buttons: 0 });
    expect(on.onUp).toHaveBeenCalledTimes(2);
    expect(on.onUp.mock.lastCall?.[0]).toBe(62);
  });

  it('does not press the keys a held pointer slides over, without glide', () => {
    const on = handlers();
    renderKeys({ ...on });
    pointer('pointerDown', 60);
    pointer('pointerOut', 60);
    pointer('pointerOver', 62);
    pointer('pointerUp', 62, { buttons: 0 });
    expect(on.onDown.mock.calls.map(([midi]) => midi)).toEqual([60]);
    expect(on.onUp.mock.calls.map(([midi]) => midi)).toEqual([60]);
  });

  it('glides: a held pointer presses each key it slides onto and lets go of the one it left', () => {
    const on = handlers();
    renderKeys({ ...on, glide: true });
    pointer('pointerDown', 60, { pointerId: 3 });
    pointer('pointerOut', 60, { pointerId: 3 });
    pointer('pointerOver', 61, { pointerId: 3 });
    pointer('pointerOut', 61, { pointerId: 3 });
    pointer('pointerOver', 62, { pointerId: 3 });
    pointer('pointerUp', 62, { pointerId: 3, buttons: 0 });
    expect(on.onDown.mock.calls.map(([midi]) => midi)).toEqual([60, 61, 62]);
    expect(on.onPress).not.toHaveBeenCalled();
    expect(on.onUp.mock.calls.map(([midi]) => midi)).toEqual([60, 61, 62]);
    expect(on.onUp.mock.calls.every(([, press]) => press.source === 'pointer:3')).toBe(true);
  });

  it('glides onto a key without having left the last one', () => {
    const on = handlers();
    renderKeys({ ...on, glide: true });
    pointer('pointerDown', 60);
    pointer('pointerOver', 64);
    expect(on.onUp.mock.calls.map(([midi]) => midi)).toEqual([60]);
    expect(on.onDown.mock.calls.map(([midi]) => midi)).toEqual([60, 64]);
  });

  it('counts a touch that enters a key and then goes down on it as one press', () => {
    // With touch, pointerenter comes before pointerdown, already with buttons 1.
    const on = handlers();
    renderKeys({ ...on, glide: true });
    pointer('pointerOver', 60, { pointerId: 4, pointerType: 'touch' });
    pointer('pointerDown', 60, { pointerId: 4, pointerType: 'touch' });
    pointer('pointerUp', 60, { pointerId: 4, pointerType: 'touch', buttons: 0 });
    expect(on.onDown).toHaveBeenCalledTimes(1);
    expect(on.onUp).toHaveBeenCalledTimes(1);
    expect(on.onUp.mock.lastCall?.[1].source).toBe('pointer:4');
  });

  it('marks a keyboard that glides, for the stylesheet', () => {
    const { rerender } = renderKeys();
    expect(box().dataset.glide).toBeUndefined();
    rerender(<PianoKeyboard aria-label="Piano" from={C3} to={C6} testId="keys" glide />);
    expect(box().dataset.glide).toBe('true');
  });

  it('lets go of a held key that leaves the keyboard when the range changes', () => {
    const on = handlers();
    const { rerender } = renderKeys({ ...on });
    pointer('pointerDown', 50, { pointerId: 1, pointerType: 'touch' });
    pointer('pointerDown', 64, { pointerId: 2, pointerType: 'touch' });
    vi.spyOn(performance, 'now').mockReturnValue(777);
    rerender(<PianoKeyboard aria-label="Piano" from={C4} to={C6} testId="keys" {...on} />);
    // D3 is gone and is let go; E4 is still there and still held.
    expect(on.onUp.mock.calls).toEqual([
      [50, { at: 777, source: 'pointer:1', pointerType: 'touch' }],
    ]);
    pointer('pointerUp', 64, { pointerId: 2, pointerType: 'touch', buttons: 0 });
    expect(on.onUp.mock.calls.map(([midi]) => midi)).toEqual([50, 64]);
    // Nothing is left to let go.
    fireEvent.blur(window);
    expect(on.onUp).toHaveBeenCalledTimes(2);
  });

  it('does not glide for a pointer that is not held', () => {
    const on = handlers();
    renderKeys({ ...on, glide: true });
    pointer('pointerOver', 62, { buttons: 0 });
    expect(on.onDown).not.toHaveBeenCalled();
  });

  it('lets go of every held key when the window loses focus', () => {
    const on = handlers();
    renderKeys({ ...on });
    pointer('pointerDown', 60, { pointerId: 1, pointerType: 'touch' });
    pointer('pointerDown', 64, { pointerId: 2, pointerType: 'touch' });
    vi.spyOn(performance, 'now').mockReturnValue(4321);
    fireEvent.blur(window);
    expect(on.onUp.mock.calls).toEqual([
      [60, { at: 4321, source: 'pointer:1', pointerType: 'touch' }],
      [64, { at: 4321, source: 'pointer:2', pointerType: 'touch' }],
    ]);
    // …and only once.
    pointer('pointerUp', 60, { pointerId: 1, pointerType: 'touch', buttons: 0 });
    fireEvent.blur(window);
    expect(on.onUp).toHaveBeenCalledTimes(2);
  });

  it('lets go of every held key when the page is hidden', () => {
    const on = handlers();
    renderKeys({ ...on });
    pointer('pointerDown', 60);
    const visibility = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible');
    fireEvent(document, new Event('visibilitychange'));
    expect(on.onUp).not.toHaveBeenCalled();
    visibility.mockReturnValue('hidden');
    fireEvent(document, new Event('visibilitychange'));
    expect(on.onUp.mock.calls.map(([midi]) => midi)).toEqual([60]);
  });

  it('lets go of every held key when it unmounts, and stops listening', () => {
    const on = handlers();
    const { unmount } = renderKeys({ ...on });
    pointer('pointerDown', 60);
    unmount();
    expect(on.onUp.mock.calls.map(([midi, press]) => [midi, press.source])).toEqual([
      [60, 'pointer:1'],
    ]);
    fireEvent.blur(window);
    expect(on.onUp).toHaveBeenCalledTimes(1);
  });

  it('calls the handlers of the latest render', () => {
    const first = handlers();
    const second = handlers();
    const { rerender } = renderKeys({ ...first });
    pointer('pointerDown', 60);
    rerender(<PianoKeyboard aria-label="Piano" from={C3} to={C6} testId="keys" {...second} />);
    fireEvent.blur(window);
    expect(first.onUp).not.toHaveBeenCalled();
    expect(second.onUp).toHaveBeenCalledTimes(1);
  });

  it('gives up the capture a touch takes, so the finger can slide to the next key', () => {
    const on = handlers();
    renderKeys({ ...on });
    const has = vi.fn(() => true);
    const release = vi.fn();
    Object.assign(key(60), { hasPointerCapture: has, releasePointerCapture: release });
    pointer('pointerDown', 60, { pointerId: 9, pointerType: 'touch' });
    expect(release).toHaveBeenCalledWith(9);
  });

  it('still reports the press where pointer capture throws', () => {
    const on = handlers();
    renderKeys({ ...on });
    Object.assign(key(60), {
      hasPointerCapture: () => {
        throw new Error('not implemented');
      },
    });
    pointer('pointerDown', 60);
    expect(on.onDown).toHaveBeenCalledTimes(1);

    Object.assign(key(62), { hasPointerCapture: undefined });
    pointer('pointerDown', 62, { pointerId: 2 });
    expect(on.onDown).toHaveBeenCalledTimes(2);
  });

  it('reports nothing while disabled', () => {
    const on = handlers();
    renderKeys({ ...on, isDisabled: true, glide: true });
    pointer('pointerDown', 60);
    pointer('pointerOver', 62);
    fireEvent.click(key(60), { detail: 0 });
    fireEvent.click(key(60), { detail: 1 });
    expect(on.onDown).not.toHaveBeenCalled();
    expect(on.onPress).not.toHaveBeenCalled();
  });

  it('lets go of every key the pointers hold when it is disabled, and gives up their capture', () => {
    const on = handlers();
    const { rerender } = renderKeys({ ...on });
    pointer('pointerDown', 60, { pointerId: 1, pointerType: 'touch' });
    pointer('pointerDown', 64, { pointerId: 2, pointerType: 'touch' });
    const release = vi.fn();
    Object.assign(key(60), { hasPointerCapture: () => true, releasePointerCapture: release });
    Object.assign(key(64), {
      hasPointerCapture: () => {
        throw new Error('not implemented');
      },
    });
    vi.spyOn(performance, 'now').mockReturnValue(808);
    rerender(
      <PianoKeyboard aria-label="Piano" from={C3} to={C6} testId="keys" {...on} isDisabled />,
    );
    expect(on.onUp.mock.calls).toEqual([
      [60, { at: 808, source: 'pointer:1', pointerType: 'touch' }],
      [64, { at: 808, source: 'pointer:2', pointerType: 'touch' }],
    ]);
    expect(release).toHaveBeenCalledWith(1);
    // …and only once.
    pointer('pointerUp', 60, { pointerId: 1, pointerType: 'touch', buttons: 0 });
    fireEvent.blur(window);
    rerender(<PianoKeyboard aria-label="Piano" from={C3} to={C6} testId="keys" {...on} />);
    expect(on.onUp).toHaveBeenCalledTimes(2);
  });

  it('opens no context menu on a long press', () => {
    renderKeys();
    const event = createEvent.contextMenu(key(60));
    fireEvent(key(60), event);
    expect(event.defaultPrevented).toBe(true);
  });
});
