// @eventuras/ratio-ui-music · presentational music controls for ratio-ui
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

// @vitest-environment jsdom

import { act, cleanup, createEvent, fireEvent, render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { MusicPress } from '../core';

import { Pad, type PadProps } from './Pad';

let captured: Set<number>;
let captureCalls: number[];

beforeEach(() => {
  captured = new Set();
  captureCalls = [];
  // jsdom has no pointer capture: a small stand-in that remembers it.
  Object.assign(HTMLElement.prototype, {
    setPointerCapture(id: number) {
      captureCalls.push(id);
      captured.add(id);
    },
    hasPointerCapture: (id: number) => captured.has(id),
    releasePointerCapture(id: number) {
      captured.delete(id);
    },
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function setup(props: Partial<PadProps> = {}) {
  const onDown = vi.fn<(press: MusicPress) => void>();
  const onUp = vi.fn<(press: MusicPress) => void>();
  render(
    <Pad testId="pad" aria-label="Pad" onDown={onDown} onUp={onUp} {...props}>
      Tap here
    </Pad>,
  );
  return { pad: screen.getByTestId('pad'), onDown, onUp };
}

const pointer = (
  type: 'pointerdown' | 'pointerup' | 'pointercancel',
  target: Element,
  init: Record<string, unknown> = {},
) => {
  const event = createEvent[
    type === 'pointerdown' ? 'pointerDown' : type === 'pointerup' ? 'pointerUp' : 'pointerCancel'
  ](target, {
    pointerId: 1,
    pointerType: 'touch',
    button: 0,
    ...init,
  });
  // jsdom's PointerEvent lacks these on some versions.
  for (const [key, value] of Object.entries({ pointerId: 1, pointerType: 'touch', ...init })) {
    if ((event as unknown as Record<string, unknown>)[key] !== value)
      Object.defineProperty(event, key, { value });
  }
  act(() => {
    fireEvent(target, event);
  });
  return event;
};

describe('Pad pointers', () => {
  it('reports a down and an up with the pointer as source', () => {
    const { pad, onDown, onUp } = setup();
    pointer('pointerdown', pad);
    expect(onDown).toHaveBeenCalledTimes(1);
    expect(onDown).toHaveBeenCalledWith({
      at: expect.any(Number),
      source: 'pointer:1',
      pointerType: 'touch',
    });
    pointer('pointerup', pad);
    expect(onUp).toHaveBeenCalledTimes(1);
    expect(onUp).toHaveBeenCalledWith({
      at: expect.any(Number),
      source: 'pointer:1',
      pointerType: 'touch',
    });
  });

  it('takes the pointer, and stops its default', () => {
    const { pad } = setup();
    const event = pointer('pointerdown', pad);
    expect(captureCalls).toEqual([1]);
    expect(event.defaultPrevented).toBe(true);
  });

  it('survives a DOM whose setPointerCapture throws', () => {
    Object.assign(HTMLElement.prototype, {
      setPointerCapture() {
        throw new DOMException('gone', 'NotFoundError');
      },
    });
    const { pad, onDown } = setup();
    pointer('pointerdown', pad);
    expect(onDown).toHaveBeenCalledTimes(1);
  });

  it('ends the press on pointerup after the finger slid off', () => {
    const { pad, onUp } = setup();
    pointer('pointerdown', pad);
    // With capture, the pointerup still comes to the pad.
    fireEvent.pointerLeave(pad, { pointerId: 1 });
    expect(onUp).not.toHaveBeenCalled();
    pointer('pointerup', pad);
    expect(onUp).toHaveBeenCalledTimes(1);
    expect(pad.getAttribute('data-held')).toBeNull();
  });

  it('ends the press on pointercancel', () => {
    const { pad, onUp } = setup();
    pointer('pointerdown', pad);
    pointer('pointercancel', pad);
    expect(onUp).toHaveBeenCalledTimes(1);
  });

  it('gives one down and one up when the pointer events repeat', () => {
    const { pad, onDown, onUp } = setup();
    pointer('pointerdown', pad);
    pointer('pointerdown', pad);
    act(() => {
      fireEvent.lostPointerCapture(pad, { pointerId: 1 });
    });
    pointer('pointerup', pad);
    pointer('pointerup', pad);
    expect(onDown).toHaveBeenCalledTimes(1);
    expect(onUp).toHaveBeenCalledTimes(1);
  });

  it('ignores a mouse button other than the primary', () => {
    const { pad, onDown } = setup();
    pointer('pointerdown', pad, { pointerType: 'mouse', button: 2 });
    expect(onDown).not.toHaveBeenCalled();
    pointer('pointerdown', pad, { pointerType: 'mouse', button: 0, pointerId: 2 });
    expect(onDown).toHaveBeenCalledTimes(1);
  });

  it('holds until both of two pointers are up', () => {
    const { pad, onDown, onUp } = setup();
    pointer('pointerdown', pad, { pointerId: 1 });
    pointer('pointerdown', pad, { pointerId: 2 });
    expect(onDown).toHaveBeenCalledTimes(2);
    expect(onDown.mock.calls.map(([press]) => press.source)).toEqual(['pointer:1', 'pointer:2']);
    pointer('pointerup', pad, { pointerId: 1 });
    expect(onUp).toHaveBeenCalledTimes(1);
    expect(pad.getAttribute('data-held')).toBe('true');
    pointer('pointerup', pad, { pointerId: 2 });
    expect(onUp).toHaveBeenCalledTimes(2);
    expect(pad.getAttribute('data-held')).toBeNull();
  });

  it('takes the press time from the event, not from the handler', () => {
    const { pad, onDown } = setup();
    const stamp = performance.now() - 40;
    pointer('pointerdown', pad, { timeStamp: stamp });
    expect(onDown.mock.calls[0]![0].at).toBe(stamp);
  });

  it('stops the context menu', () => {
    const { pad } = setup();
    const event = createEvent.contextMenu(pad);
    fireEvent(pad, event);
    expect(event.defaultPrevented).toBe(true);
  });

  it('ignores presses when disabled, and says so', () => {
    const { pad, onDown, onUp } = setup({ isDisabled: true });
    pointer('pointerdown', pad);
    pointer('pointerup', pad);
    fireEvent.keyDown(pad, { key: 'Enter', code: 'Enter' });
    fireEvent.keyUp(pad, { key: 'Enter', code: 'Enter' });
    expect(onDown).not.toHaveBeenCalled();
    expect(onUp).not.toHaveBeenCalled();
    expect(pad.getAttribute('aria-disabled')).toBe('true');
    expect(pad.isConnected).toBe(true);
  });

  it('lets go of a press when it becomes disabled', () => {
    const onUp = vi.fn();
    const { rerender } = render(
      <Pad testId="pad" onUp={onUp}>
        Tap
      </Pad>,
    );
    pointer('pointerdown', screen.getByTestId('pad'));
    rerender(
      <Pad testId="pad" onUp={onUp} isDisabled>
        Tap
      </Pad>,
    );
    expect(onUp).toHaveBeenCalledTimes(1);
  });
});

describe('Pad keys', () => {
  it.each([
    ['Enter', 'Enter', 'Enter'],
    [' ', 'Space', 'Space'],
  ])('presses on %j down and releases on up', (key, code, name) => {
    const { pad, onDown, onUp } = setup();
    const down = createEvent.keyDown(pad, { key, code });
    fireEvent(pad, down);
    expect(down.defaultPrevented).toBe(true);
    expect(onDown).toHaveBeenCalledWith({
      at: expect.any(Number),
      source: `key:${name}`,
      pointerType: 'keyboard',
    });
    expect(pad.getAttribute('data-held')).toBe('true');
    const up = createEvent.keyUp(pad, { key, code });
    fireEvent(pad, up);
    expect(up.defaultPrevented).toBe(true);
    expect(onUp).toHaveBeenCalledWith({
      at: expect.any(Number),
      source: `key:${name}`,
      pointerType: 'keyboard',
    });
    expect(pad.getAttribute('data-held')).toBeNull();
  });

  it('ignores a key that repeats', () => {
    const { pad, onDown, onUp } = setup();
    fireEvent.keyDown(pad, { key: 'Enter', code: 'Enter' });
    fireEvent.keyDown(pad, { key: 'Enter', code: 'Enter', repeat: true });
    fireEvent.keyDown(pad, { key: 'Enter', code: 'Enter' });
    fireEvent.keyUp(pad, { key: 'Enter', code: 'Enter' });
    fireEvent.keyUp(pad, { key: 'Enter', code: 'Enter' });
    expect(onDown).toHaveBeenCalledTimes(1);
    expect(onUp).toHaveBeenCalledTimes(1);
  });

  it('ignores other keys', () => {
    const { pad, onDown } = setup();
    fireEvent.keyDown(pad, { key: 'a', code: 'KeyA' });
    expect(onDown).not.toHaveBeenCalled();
  });

  it('lets go of a held key when focus leaves', () => {
    const { pad, onUp } = setup();
    fireEvent.keyDown(pad, { key: 'Enter', code: 'Enter' });
    fireEvent.blur(pad);
    expect(onUp).toHaveBeenCalledTimes(1);
    expect(pad.getAttribute('data-held')).toBeNull();
  });

  it('presses once for an activation with no pointer or key behind it', () => {
    const { pad, onDown, onUp } = setup();
    fireEvent.click(pad, { detail: 0 });
    expect(onDown).toHaveBeenCalledTimes(1);
    expect(onUp).toHaveBeenCalledTimes(1);
  });

  it('does not press twice for a click that follows a pointer', () => {
    const { pad, onDown } = setup();
    pointer('pointerdown', pad);
    pointer('pointerup', pad);
    fireEvent.click(pad, { detail: 1 });
    expect(onDown).toHaveBeenCalledTimes(1);
  });
});

describe('Pad release', () => {
  it('lets go of a held pointer when the window blurs', () => {
    const { pad, onUp } = setup();
    pointer('pointerdown', pad);
    act(() => {
      window.dispatchEvent(new Event('blur'));
    });
    expect(onUp).toHaveBeenCalledTimes(1);
    expect(onUp.mock.calls[0]![0]).toMatchObject({ source: 'pointer:1', pointerType: 'touch' });
    expect(pad.getAttribute('data-held')).toBeNull();
    // The pointerup that comes later is not a second up.
    pointer('pointerup', pad);
    expect(onUp).toHaveBeenCalledTimes(1);
  });

  it('lets go when the page is hidden, and not when it is shown', () => {
    const { pad, onUp } = setup();
    let state: DocumentVisibilityState = 'visible';
    vi.spyOn(document, 'visibilityState', 'get').mockImplementation(() => state);
    pointer('pointerdown', pad);
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(onUp).not.toHaveBeenCalled();
    state = 'hidden';
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(onUp).toHaveBeenCalledTimes(1);
  });

  it('lets go of a pointer and a key on unmount, stamped with performance.now()', () => {
    const onUp = vi.fn<(press: MusicPress) => void>();
    const { unmount } = render(
      <Pad testId="pad" onUp={onUp}>
        Tap
      </Pad>,
    );
    const pad = screen.getByTestId('pad');
    pointer('pointerdown', pad);
    fireEvent.keyDown(pad, { key: ' ', code: 'Space' });
    vi.spyOn(performance, 'now').mockReturnValue(1234);
    unmount();
    expect(onUp.mock.calls.map(([press]) => [press.source, press.at])).toEqual([
      ['pointer:1', 1234],
      ['key:Space', 1234],
    ]);
  });
});

describe('Pad markup', () => {
  it('is a button in the Tab order', () => {
    const { pad } = setup();
    expect(pad.tagName).toBe('BUTTON');
    expect(pad.getAttribute('type')).toBe('button');
    expect(pad.getAttribute('tabindex')).toBeNull();
  });

  it('leaves the Tab order when it is not focusable', () => {
    const { pad } = setup({ focusable: false });
    expect(pad.getAttribute('tabindex')).toBe('-1');
  });

  it('maps selected to aria-pressed, and sets none when it is never given', () => {
    const { pad } = setup();
    expect(pad.getAttribute('aria-pressed')).toBeNull();
    cleanup();
    expect(setup({ selected: true }).pad.getAttribute('aria-pressed')).toBe('true');
    cleanup();
    expect(setup({ selected: false }).pad.getAttribute('aria-pressed')).toBe('false');
  });

  it('shows held for the held prop, and for a pointer on its own', () => {
    const { pad } = setup({ held: true });
    expect(pad.getAttribute('data-held')).toBe('true');
    pointer('pointerdown', pad);
    pointer('pointerup', pad);
    expect(pad.getAttribute('data-held')).toBe('true');
  });

  it('keeps a dimmed pad pressable', () => {
    const { pad, onDown } = setup({ dimmed: true });
    expect(pad.getAttribute('data-dimmed')).toBe('true');
    pointer('pointerdown', pad);
    expect(onDown).toHaveBeenCalledTimes(1);
  });

  it('takes the shape, class and corner', () => {
    const { pad } = setup({ shape: 'wide', className: 'mine', corner: '7' });
    expect(pad.getAttribute('data-shape')).toBe('wide');
    expect(pad.className).toBe('ratio-pad mine');
    expect(pad.textContent).toBe('7 Tap here');
  });

  it('has no axe violations', async () => {
    const { pad } = setup({ selected: true, corner: '1' });
    document.body.append(pad.parentElement ?? pad);
    const report = await axe.run(document.body);
    expect(report.violations.map((violation) => `${violation.id}: ${violation.help}`)).toEqual([]);
  });
});
