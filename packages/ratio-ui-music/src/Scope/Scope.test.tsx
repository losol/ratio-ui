// @eventuras/ratio-ui-music · presentational music controls for ratio-ui
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

// @vitest-environment jsdom

import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Scope, type ScopeProps } from './Scope';

/** A canvas context that records the paths it is asked to draw. */
interface Path {
  strokeStyle: string;
  lineWidth: number;
  points: { x: number; y: number }[];
}
let paths: Path[] = [];
let clears = 0;

function fakeContext() {
  let current: Path | null = null;
  const state = { strokeStyle: '', lineWidth: 1, lineJoin: '' };
  return Object.assign(state, {
    setTransform: vi.fn(),
    clearRect: () => {
      clears += 1;
      paths = [];
    },
    beginPath: () => {
      current = { strokeStyle: state.strokeStyle, lineWidth: state.lineWidth, points: [] };
    },
    moveTo: (x: number, y: number) => current?.points.push({ x, y }),
    lineTo: (x: number, y: number) => current?.points.push({ x, y }),
    stroke: () => {
      if (current) paths.push(current);
    },
  });
}

let queue: Map<number, FrameRequestCallback>;
let nextId: number;
const cancel = vi.fn((id: number) => queue.delete(id));

/** Runs the callbacks that are queued now, as one animation frame. */
function frame(count = 1) {
  for (let i = 0; i < count; i += 1) {
    const due = [...queue.entries()];
    queue.clear();
    act(() => {
      for (const [, callback] of due) callback(performance.now());
    });
  }
}

let box = { width: 300, height: 100 };
let dpr = 1;
let intersect: ((entries: Partial<IntersectionObserverEntry>[]) => void) | null = null;
let resizeNow: (() => void) | null = null;
let hidden = false;

const sine = (into: Float32Array) => {
  for (let i = 0; i < into.length; i += 1) into[i] = Math.sin((2 * Math.PI * i) / 128);
  return true;
};

const flat = () => paths.find((path) => path.lineWidth === 2);

function mount(props: Partial<ScopeProps> = {}) {
  return render(<Scope read={sine} aria-label="Output" testId="scope" {...props} />);
}

beforeEach(() => {
  paths = [];
  clears = 0;
  queue = new Map();
  nextId = 1;
  cancel.mockClear();
  box = { width: 300, height: 100 };
  dpr = 1;
  hidden = false;
  intersect = null;
  resizeNow = null;
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    const id = nextId++;
    queue.set(id, callback);
    return id;
  });
  vi.stubGlobal('cancelAnimationFrame', cancel);
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(callback: () => void) {
        resizeNow = callback;
      }
      observe() {}
      disconnect() {}
    },
  );
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(callback: (entries: Partial<IntersectionObserverEntry>[]) => void) {
        intersect = callback;
      }
      observe() {}
      disconnect() {}
    },
  );
  const context = fakeContext();
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => context as never);
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(() => box.width);
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockImplementation(() => box.height);
  vi.stubGlobal('devicePixelRatio', dpr);
  Object.defineProperty(window, 'devicePixelRatio', { configurable: true, get: () => dpr });
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('Scope', () => {
  it('is an image with a name and is not focusable', () => {
    mount();
    const canvas = screen.getByRole('img', { name: 'Output' });
    expect(canvas.tagName).toBe('CANVAS');
    expect(canvas.hasAttribute('tabindex')).toBe(false);
    expect(canvas.getAttribute('data-testid')).toBe('scope');
  });

  it('passes className on', () => {
    mount({ className: 'h-24' });
    expect(screen.getByTestId('scope').className).toBe('ratio-scope h-24');
  });

  it('draws a flat line when read returns false', () => {
    mount({ read: () => false });
    frame();
    const trace = flat();
    expect(trace?.points.length).toBeGreaterThan(1);
    expect(new Set(trace?.points.map((point) => point.y))).toEqual(new Set([50]));
  });

  it('draws a midline in the grid colour and a 2 px trace', () => {
    const getComputedStyleSpy = vi.spyOn(window, 'getComputedStyle').mockReturnValue({
      getPropertyValue: (name: string) => (name === '--scope-line' ? ' red ' : 'blue'),
    } as never);
    mount();
    frame();
    expect(getComputedStyleSpy).toHaveBeenCalled();
    const [midline, trace] = paths;
    expect(midline).toMatchObject({ strokeStyle: 'blue', lineWidth: 1 });
    expect(midline?.points).toEqual([
      { x: 0, y: 50 },
      { x: 300, y: 50 },
    ]);
    expect(trace).toMatchObject({ strokeStyle: 'red', lineWidth: 2 });
  });

  it('clamps the trace to 90% of the half-height and applies the gain', () => {
    mount({
      read: (into) => {
        into.fill(0.5);
        return true;
      },
      gain: 10,
    });
    frame();
    const ys = flat()?.points.map((point) => point.y);
    // Full scale up is 50 - 0.9 * 50 = 5.
    expect(new Set(ys)).toEqual(new Set([5]));
  });

  it('starts at an upward zero crossing with trigger rising, and at 0 when free', () => {
    // Negative for 100 samples, then a rise: the crossing is at 100.
    const step = (into: Float32Array) => {
      into.fill(0.5);
      into.fill(-0.5, 0, 100);
      return true;
    };
    mount({ read: step, window: 1024, bufferSize: 2048, trigger: 'rising' });
    frame();
    expect(flat()?.points[0]?.y).toBeCloseTo(50 - 0.5 * 0.9 * 50);
    cleanup();
    mount({ read: step, window: 1024, bufferSize: 2048, trigger: 'free' });
    frame();
    expect(flat()?.points[0]?.y).toBeCloseTo(50 + 0.5 * 0.9 * 50);
  });

  it('hands read a buffer of bufferSize samples', () => {
    const read = vi.fn((into: Float32Array) => {
      into.fill(0);
      return true;
    });
    mount({ read, bufferSize: 512, window: 256 });
    frame();
    expect(read.mock.calls[0]?.[0]).toHaveLength(512);
  });

  it('sizes the canvas to its box times the device pixel ratio', () => {
    dpr = 2;
    mount();
    const canvas = screen.getByTestId('scope') as HTMLCanvasElement;
    expect(canvas.width).toBe(600);
    expect(canvas.height).toBe(200);
    box = { width: 150, height: 40 };
    dpr = 3;
    act(() => resizeNow?.());
    expect(canvas.width).toBe(450);
    expect(canvas.height).toBe(120);
  });

  it('draws the last frame again after a resize', () => {
    mount();
    frame();
    const before = clears;
    box = { width: 200, height: 100 };
    act(() => resizeNow?.());
    expect(clears).toBe(before + 1);
    expect(flat()?.points.at(-1)?.x).toBe(200);
  });

  it('cancels its animation frame on unmount and does not read again', () => {
    const read = vi.fn(sine);
    const { unmount } = mount({ read });
    frame();
    expect(queue.size).toBe(1);
    unmount();
    expect(cancel).toHaveBeenCalled();
    expect(queue.size).toBe(0);
    expect(read).toHaveBeenCalledTimes(1);
  });

  it('stops calling read while paused, keeps the last frame, and resumes', () => {
    const read = vi.fn(sine);
    const { rerender } = mount({ read });
    frame(3);
    expect(read).toHaveBeenCalledTimes(3);
    rerender(<Scope read={read} aria-label="Output" testId="scope" paused />);
    expect(queue.size).toBe(0);
    frame(3);
    expect(read).toHaveBeenCalledTimes(3);
    expect(flat()).toBeDefined();
    rerender(<Scope read={read} aria-label="Output" testId="scope" />);
    frame();
    expect(read).toHaveBeenCalledTimes(4);
  });

  it('does not call read when it starts paused', () => {
    const read = vi.fn(sine);
    mount({ read, paused: true });
    frame(2);
    expect(read).not.toHaveBeenCalled();
    expect(flat()).toBeDefined();
  });

  it('stops while the document is hidden and resumes when it is shown', () => {
    const read = vi.fn(sine);
    mount({ read });
    frame();
    hidden = true;
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(queue.size).toBe(0);
    frame(2);
    expect(read).toHaveBeenCalledTimes(1);
    hidden = false;
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    frame();
    expect(read).toHaveBeenCalledTimes(2);
  });

  it('stops while off screen and resumes when it is back', () => {
    const read = vi.fn(sine);
    mount({ read });
    frame();
    act(() => intersect?.([{ isIntersecting: false }]));
    expect(queue.size).toBe(0);
    frame(2);
    expect(read).toHaveBeenCalledTimes(1);
    act(() => intersect?.([{ isIntersecting: true }]));
    frame();
    expect(read).toHaveBeenCalledTimes(2);
  });

  it('reads the colours every 60 frames, not every frame', () => {
    const spy = vi.spyOn(window, 'getComputedStyle');
    mount();
    frame(59);
    const early = spy.mock.calls.length;
    expect(early).toBeLessThanOrEqual(2);
    frame(2);
    expect(spy.mock.calls.length).toBeGreaterThan(early);
    frame(58);
    expect(spy.mock.calls.length - early).toBeLessThanOrEqual(2);
  });

  it('still runs where ResizeObserver and IntersectionObserver are missing', () => {
    vi.stubGlobal('ResizeObserver', undefined);
    vi.stubGlobal('IntersectionObserver', undefined);
    const read = vi.fn(sine);
    mount({ read });
    frame();
    expect(read).toHaveBeenCalledTimes(1);
  });

  it('does not throw when the canvas has no 2d context', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    mount();
    expect(() => frame(2)).not.toThrow();
  });
});
