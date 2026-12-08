// @eventuras/ratio-ui-music · presentational music controls for ratio-ui
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

'use client';

import { cn } from '@eventuras/ratio-ui/utils';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';

import {
  BLACK_KEY_WIDTH,
  centredScroll,
  pianoLayout,
  pressTime,
  scrollIntoBox,
  whiteKeyCount,
  type MusicPress,
  type PianoKeyLayout,
} from '../core';

/** How a lit key is coloured: a right or a wrong answer, or one of two tones for the app's own use. */
export type PianoKeyTone = 'right' | 'wrong' | 'primary' | 'accent';

/** A key to light, and the tone to light it in. */
export interface PianoLitKey {
  /** MIDI note number of the key. */
  midi: number;
  tone: PianoKeyTone;
}

/** A stretch of keys, by MIDI note number, both ends included. */
export interface PianoKeyRange {
  from: number;
  to: number;
}

/** The narrowest and widest a white key may be in the `playable` layout, in px. */
export interface PianoKeyWidth {
  /** @default 44 */
  min?: number;
  /** @default 72 */
  max?: number;
}

/** The words the keyboard shows. */
export interface PianoKeyboardLabels {
  /** Shown under the keys while they do not all fit. @default 'Scroll for more keys' */
  scrollHint?: string;
}

export interface PianoKeyboardProps {
  /** Lowest key, as a MIDI note number: 60 is middle C. */
  from: number;
  /**
   * Highest key, as a MIDI note number. A range that starts or ends on a
   * black key also gets the white key outside it (see `pianoRange` in
   * `@eventuras/ratio-ui-music/core`).
   */
  to: number;
  /** Accessible name of the keyboard. */
  'aria-label': string;
  /**
   * Accessible name of a key. This is where an app names notes its own way
   * (the Norwegian «H», solfège).
   * @default English note names with the octave: `C4`, `F sharp 3`
   */
  keyName?: (midi: number) => string;
  /** What a key shows. Hidden from assistive technology, which reads `keyName`. Without it the keys are blank. */
  keyLabel?: (midi: number) => ReactNode;
  /** Put a dot on middle C (MIDI 60). @default false */
  markMiddleC?: boolean;
  /** The keys that are held down now. */
  down?: Iterable<number>;
  /** The keys that are lit, each in its tone. */
  lit?: readonly PianoLitKey[];
  /**
   * How the keys take their width. `playable`: each white key is between
   * `keyWidth.min` and `keyWidth.max` wide, and the keyboard scrolls sideways
   * when they do not all fit. `fit`: the keys share the width there is.
   * @default 'playable'
   */
  layout?: 'playable' | 'fit';
  /** Width of a white key in the `playable` layout, in px. @default { min: 44, max: 72 } */
  keyWidth?: PianoKeyWidth;
  /** Height of the keys. @default 'md' */
  size?: 'sm' | 'md';
  /**
   * The keys a scrolling keyboard opens on: centred when the keyboard mounts
   * and when the range changes. A stretch wider than the box shows from its
   * start. Without it the keyboard opens on its lowest keys.
   */
  focusRange?: PianoKeyRange;
  /** A key to bring into view, with a white key of room on each side. Scrolls no further than it must. */
  reveal?: number | null;
  /** A stretch of keys to mark: the keys in play, for one. */
  markedRange?: PianoKeyRange;
  /**
   * A pointer that is held and slides onto another key presses that key and
   * lets go of the one it left. A finger then plays along the keys instead of
   * scrolling them sideways (`touch-action: pan-y`), so a keyboard that
   * glides is best one that fits.
   * @default false
   */
  glide?: boolean;
  /** Held keys darken without moving. Reduced motion does the same on its own. @default false */
  still?: boolean;
  /**
   * A key was clicked, or the focused key was activated with Enter or Space.
   * A click comes on release, and not at all when the touch turned into a
   * scroll of the keys, so a finger that pans the keyboard presses nothing.
   * Only without `onDown`: when `onDown` is given, every press (pointer,
   * Enter, Space, assistive technology) goes to `onDown` and `onUp`, and
   * `onPress` is not called.
   */
  onPress?: (midi: number, press: MusicPress) => void;
  /**
   * A pointer went down on a key or slid onto it with `glide`, Enter or Space
   * went down on the focused key (`source` `key:Enter` or `key:Space`), or
   * assistive technology activated it (`key:Click`, followed by its `onUp` at
   * once). Every `onDown` is followed by an `onUp` with the same `source`.
   */
  onDown?: (midi: number, press: MusicPress) => void;
  /**
   * The pointer that held a key let go of it, left it, or was cancelled; the
   * Enter or Space that held it came up, or focus left the key. Also when the
   * window loses focus, the page is hidden, the keyboard unmounts or is
   * disabled.
   */
  onUp?: (midi: number, press: MusicPress) => void;
  /** Whether the keys do not all fit, so that the keyboard scrolls. Called on mount and whenever it changes. */
  onOverflowChange?: (overflowing: boolean) => void;
  labels?: PianoKeyboardLabels;
  isDisabled?: boolean;
  /** Added to the root, which is the box that scrolls. */
  className?: string;
  testId?: string;
}

const DEFAULT_LABELS: Required<PianoKeyboardLabels> = {
  scrollHint: 'Scroll for more keys',
};

const MIDDLE_C = 60;
const NOTE_NAMES = [
  'C',
  'C sharp',
  'D',
  'D sharp',
  'E',
  'F',
  'F sharp',
  'G',
  'G sharp',
  'A',
  'A sharp',
  'B',
];

/** `C4`, `F sharp 3`: the name a key has when the app gives none. */
function defaultKeyName(midi: number): string {
  const name = NOTE_NAMES[((midi % 12) + 12) % 12] ?? '';
  const octave = Math.floor(midi / 12) - 1;
  return name.length > 1 ? `${name} ${octave}` : `${name}${octave}`;
}

/** A pointer that holds a key. */
interface HeldKey {
  midi: number;
  pointerType: MusicPress['pointerType'];
}

function pointerTypeOf(event: PointerEvent): MusicPress['pointerType'] {
  return event.pointerType === 'touch' || event.pointerType === 'pen' ? event.pointerType : 'mouse';
}

/** Enter and Space press the focused key. */
const isActivationKey = (event: KeyboardEvent) => event.key === 'Enter' || event.key === ' ';

/** The key's `code`, or its name where the browser gives none. */
const activationCode = (event: KeyboardEvent) =>
  event.code || (event.key === ' ' ? 'Space' : 'Enter');

/** Whether the keys are wider than the box. One px of slack, for widths that round. */
function isOverflowing(box: HTMLElement): boolean {
  return box.scrollWidth > box.clientWidth + 1;
}

/**
 * A stretch of the keys (shares 0–1 of the strip of keys) as shares of the
 * box's whole scroll width, which also holds the box's padding.
 */
function sharesOfBox(
  box: HTMLElement,
  strip: HTMLElement,
  start: number,
  end: number,
): [number, number] | null {
  const total = box.scrollWidth;
  if (!(total > 0)) return null;
  // A stretch that reaches an end of the keys reaches that end of the box,
  // room included.
  return [
    start <= 0 ? 0 : (strip.offsetLeft + start * strip.offsetWidth) / total,
    end >= 1 ? 1 : (strip.offsetLeft + end * strip.offsetWidth) / total,
  ];
}

/**
 * A piano keyboard that draws its keys and reports presses. It makes no
 * sound and keeps no state of its own beyond which pointer, Enter or Space
 * holds which key: the app says which keys are `down` and `lit`.
 *
 * Presses carry the event's own time (`MusicPress.at`), on
 * `performance.now()`'s clock. `onDown` reports a key when the pointer, or
 * Enter or Space on the focused key, goes down on it and `onUp` when it lets
 * go: what an instrument plays from. `onPress` reports a click: what a game
 * that asks for a key listens to, without `onDown`.
 *
 * The keyboard is one Tab stop. Left and Right move through the keys in pitch
 * order, Home and End go to the ends, and Enter or Space holds the focused
 * key down for as long as it is held: one `onDown`, one `onUp`, however long
 * the key repeats. The key shows `data-down` meanwhile. A held key is let go
 * when focus leaves it (the arrows move on), and, like a pointer's, when the
 * window loses focus, the page is hidden, or the keyboard unmounts or is
 * disabled.
 *
 * Needs `@eventuras/ratio-ui-music/music.css`.
 *
 * @example
 * ```tsx
 * <PianoKeyboard
 *   aria-label="Piano"
 *   from={48}
 *   to={72}
 *   down={held}
 *   glide
 *   onDown={(midi) => synth.noteOn(midi)}
 *   onUp={(midi) => synth.noteOff(midi)}
 * />
 * ```
 *
 * @beta This component is experimental — prop shape may change before release.
 */
export function PianoKeyboard({
  from,
  to,
  'aria-label': ariaLabel,
  keyName = defaultKeyName,
  keyLabel,
  markMiddleC = false,
  down,
  lit,
  layout = 'playable',
  keyWidth,
  size = 'md',
  focusRange,
  reveal,
  markedRange,
  glide = false,
  still = false,
  onPress,
  onDown,
  onUp,
  onOverflowChange,
  labels,
  isDisabled = false,
  className,
  testId,
}: Readonly<PianoKeyboardProps>) {
  const text = { ...DEFAULT_LABELS, ...labels };
  const minKeyWidth = keyWidth?.min ?? 44;
  const maxKeyWidth = keyWidth?.max ?? 72;

  const keys = useMemo(() => pianoLayout(from, to), [from, to]);
  const whites = useMemo(() => whiteKeyCount(from, to), [from, to]);
  const downKeys = useMemo(() => new Set(down), [down]);
  const litKeys = useMemo(() => new Map(lit?.map((key) => [key.midi, key.tone])), [lit]);

  const boxRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  // Null until the box is measured: on the server and in the first render.
  const [measured, setMeasured] = useState<boolean | null>(null);
  const overflowing = measured === true;

  // The callbacks as they are now, for the listeners that outlive a render.
  const callbacks = useRef({ onPress, onDown, onUp, onOverflowChange });
  useEffect(() => {
    callbacks.current = { onPress, onDown, onUp, onOverflowChange };
  });

  /** Where a stretch of keys sits in the strip, as shares 0–1 of its width. Null when none of it is on the keyboard. */
  const stretchOf = useCallback(
    (range: PianoKeyRange, room = 0): [number, number] | null => {
      const low = Math.min(range.from, range.to);
      const high = Math.max(range.from, range.to);
      const inside = keys.filter((key) => key.midi >= low && key.midi <= high);
      if (inside.length === 0 || whites === 0) return null;
      const start = Math.min(...inside.map((key) => key.x)) - room;
      const end =
        Math.max(...inside.map((key) => key.x + (key.black ? BLACK_KEY_WIDTH : 1))) + room;
      return [Math.max(0, start) / whites, Math.min(whites, end) / whites];
    },
    [keys, whites],
  );

  // --- Overflow: measured, and measured again when the box or the keys resize.
  // biome-ignore lint/correctness/useExhaustiveDependencies: the extra dependencies change the keys' widths, so the overflow is measured again when they change
  useLayoutEffect(() => {
    const box = boxRef.current;
    const strip = stripRef.current;
    if (!box || !strip) return;
    const measure = () => setMeasured(isOverflowing(box));
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    observer.observe(strip);
    return () => observer.disconnect();
  }, [whites, layout, minKeyWidth, maxKeyWidth]);

  const reportedOverflow = useRef<boolean | null>(null);
  useEffect(() => {
    if (measured === null || reportedOverflow.current === measured) return;
    reportedOverflow.current = measured;
    callbacks.current.onOverflowChange?.(measured);
  }, [measured]);

  // --- Scrolling. `scrollLeft` is set directly, and only while the keys overflow.
  const scrollTo = useCallback(
    (stretch: [number, number] | 'start' | null, how: 'centre' | 'reveal') => {
      const box = boxRef.current;
      const strip = stripRef.current;
      if (!box || !strip || !stretch || !isOverflowing(box)) return;
      if (stretch === 'start') {
        box.scrollLeft = 0;
        return;
      }
      const shares = sharesOfBox(box, strip, stretch[0], stretch[1]);
      if (!shares) return;
      box.scrollLeft =
        how === 'centre'
          ? centredScroll(box, shares[0], shares[1])
          : scrollIntoBox(box, shares[0], shares[1]);
    },
    [],
  );

  const focusFrom = focusRange?.from;
  const focusTo = focusRange?.to;
  // On mount and when the range changes: open on the focus range, or on the
  // lowest keys when there is none.
  // biome-ignore lint/correctness/useExhaustiveDependencies: layout and key widths move the focus range on screen, so it is scrolled to again when they change
  useLayoutEffect(() => {
    const stretch =
      focusFrom === undefined || focusTo === undefined
        ? null
        : stretchOf({ from: focusFrom, to: focusTo });
    scrollTo(stretch ?? 'start', 'centre');
  }, [focusFrom, focusTo, stretchOf, scrollTo, layout, minKeyWidth, maxKeyWidth]);

  // A key to reveal: into view with a white key of room on each side.
  useLayoutEffect(() => {
    if (reveal === null || reveal === undefined) return;
    scrollTo(stretchOf({ from: reveal, to: reveal }, 1), 'reveal');
  }, [reveal, stretchOf, scrollTo]);

  // --- Pointers: which pointer holds which key.
  const held = useRef(new Map<number, HeldKey>());
  /** The last pointer that went down on each key, for a click that does not say which pointer made it. */
  const lastPointer = useRef(
    new Map<number, { pointerId: number; pointerType: MusicPress['pointerType'] }>(),
  );

  // --- Enter and Space: which key (`KeyboardEvent.code`) holds which key of
  // the piano. A ref, because a second keydown can come before the next
  // render; the state shows the held keys as `data-down`.
  const keyboardHeld = useRef(new Map<string, number>());
  const [keyboardDown, setKeyboardDown] = useState<ReadonlySet<number>>(() => new Set());
  const syncKeyboardDown = useCallback(
    () => setKeyboardDown(new Set(keyboardHeld.current.values())),
    [],
  );

  /** Let go of the keys Enter and Space hold that `which` picks. No keyup will come for them here. */
  const releaseKeyboard = useCallback(
    (which: (midi: number) => boolean, at: number) => {
      const ended = [...keyboardHeld.current].filter(([, midi]) => which(midi));
      if (ended.length === 0) return;
      for (const [code] of ended) keyboardHeld.current.delete(code);
      syncKeyboardDown();
      for (const [code, midi] of ended) {
        callbacks.current.onUp?.(midi, { at, source: `key:${code}`, pointerType: 'keyboard' });
      }
    },
    [syncKeyboardDown],
  );

  const pressKey = (midi: number, event: PointerEvent) => {
    const holding = held.current.get(event.pointerId);
    // Already down on this key: a touch that glides enters the key before it
    // goes down on it, and that is one press, not two.
    if (holding?.midi === midi) return;
    // One pointer holds one key: the one it held is let go first.
    if (holding) releaseKey(holding.midi, event);
    const pointerType = pointerTypeOf(event);
    held.current.set(event.pointerId, { midi, pointerType });
    lastPointer.current.set(midi, { pointerId: event.pointerId, pointerType });
    onDown?.(midi, {
      at: pressTime(event.nativeEvent),
      source: `pointer:${event.pointerId}`,
      pointerType,
    });
  };

  /** Let go of the key this pointer holds, if it is `midi`. */
  const releaseKey = (midi: number, event: PointerEvent) => {
    const key = held.current.get(event.pointerId);
    if (key?.midi !== midi) return;
    held.current.delete(event.pointerId);
    onUp?.(midi, {
      at: pressTime(event.nativeEvent),
      source: `pointer:${event.pointerId}`,
      pointerType: key.pointerType,
    });
  };

  // Whatever is still held is let go when the window loses focus, the page
  // is hidden or the keyboard unmounts: no pointerup will come for it.
  useEffect(() => {
    const keysHeld = held.current;
    const releaseAll = () => {
      const at = performance.now();
      for (const [pointerId, key] of [...keysHeld]) {
        keysHeld.delete(pointerId);
        callbacks.current.onUp?.(key.midi, {
          at,
          source: `pointer:${pointerId}`,
          pointerType: key.pointerType,
        });
      }
      releaseKeyboard(() => true, at);
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') releaseAll();
    };
    window.addEventListener('blur', releaseAll);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.removeEventListener('blur', releaseAll);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      releaseAll();
    };
  }, [releaseKeyboard]);

  // A key that leaves the keyboard while it is held (the range changed) gets
  // no pointerup or keyup: it is let go here.
  useEffect(() => {
    const at = performance.now();
    const gone = (midi: number) => !keys.some((rendered) => rendered.midi === midi);
    for (const [pointerId, key] of [...held.current]) {
      if (!gone(key.midi)) continue;
      held.current.delete(pointerId);
      callbacks.current.onUp?.(key.midi, {
        at,
        source: `pointer:${pointerId}`,
        pointerType: key.pointerType,
      });
    }
    releaseKeyboard(gone, at);
  }, [keys, releaseKeyboard]);

  // A keyboard that is disabled while a pointer, Enter or Space holds a key
  // gets no pointerup or keyup for it.
  useEffect(() => {
    if (!isDisabled) return;
    const at = performance.now();
    for (const [pointerId, key] of [...held.current]) {
      held.current.delete(pointerId);
      const element = boxRef.current?.querySelector<HTMLElement>(`[data-midi="${key.midi}"]`);
      try {
        if (element?.hasPointerCapture(pointerId)) element.releasePointerCapture(pointerId);
      } catch {
        // Not every DOM has pointer capture, and a pointer may be gone already.
      }
      callbacks.current.onUp?.(key.midi, {
        at,
        source: `pointer:${pointerId}`,
        pointerType: key.pointerType,
      });
    }
    releaseKeyboard(() => true, at);
  }, [isDisabled, releaseKeyboard]);

  const midiOf = (element: HTMLElement) => Number(element.dataset.midi);

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    // The primary button only. Touch and pen report 0 too.
    if (isDisabled || event.button !== 0) return;
    // A touch is captured by the key it lands on, which would keep the keys
    // beside it from hearing the finger slide onto them.
    try {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    } catch {
      // Not every DOM has pointer capture, and a pointer may be gone already.
    }
    pressKey(midiOf(event.currentTarget), event);
  };

  const handlePointerEnter = (event: PointerEvent<HTMLButtonElement>) => {
    if (!glide || isDisabled || (event.buttons & 1) === 0) return;
    // A key it did not leave by the book (a fast slide) is let go in pressKey.
    pressKey(midiOf(event.currentTarget), event);
  };

  const handlePointerEnd = (event: PointerEvent<HTMLButtonElement>) => {
    releaseKey(midiOf(event.currentTarget), event);
  };

  // --- Keyboard: one Tab stop, the arrows move it.
  const [tabStop, setTabStop] = useState<number | null>(null);
  const firstStop = keys.find((key) => key.midi === focusFrom)?.midi ?? keys[0]?.midi;
  const currentStop = keys.some((key) => key.midi === tabStop) ? tabStop : firstStop;

  /** Without `onDown`: which of Enter and Space is about to click the key. */
  const activationKey = useRef<string | null>(null);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (isActivationKey(event)) {
      // With `onDown`, the press is reported here and its click is prevented,
      // so that it is not reported twice. Without it, the click reports it to
      // `onPress`: once for each time the key goes down, not for each repeat.
      if (onDown || event.repeat) event.preventDefault();
      if (isDisabled || event.repeat) return;
      const code = activationCode(event);
      // A second keydown of a key that is down (no keyup came) is not another press.
      if (keyboardHeld.current.has(code)) return;
      if (!onDown) activationKey.current = code;
      const midi = midiOf(event.currentTarget);
      keyboardHeld.current.set(code, midi);
      syncKeyboardDown();
      onDown?.(midi, {
        at: pressTime(event.nativeEvent),
        source: `key:${code}`,
        pointerType: 'keyboard',
      });
      return;
    }
    const index = keys.findIndex((key) => key.midi === midiOf(event.currentTarget));
    const target =
      event.key === 'ArrowRight'
        ? keys[index + 1]
        : event.key === 'ArrowLeft'
          ? keys[index - 1]
          : event.key === 'Home'
            ? keys[0]
            : event.key === 'End'
              ? keys.at(-1)
              : undefined;
    if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    if (!target) return;
    boxRef.current?.querySelector<HTMLElement>(`[data-midi="${target.midi}"]`)?.focus();
  };

  const handleKeyUp = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (!isActivationKey(event)) return;
    if (onDown) event.preventDefault();
    const code = activationCode(event);
    const midi = keyboardHeld.current.get(code);
    if (midi === undefined) return;
    keyboardHeld.current.delete(code);
    syncKeyboardDown();
    onUp?.(midi, {
      at: pressTime(event.nativeEvent),
      source: `key:${code}`,
      pointerType: 'keyboard',
    });
  };

  // Focus that leaves a key Enter or Space holds (the arrows move on, Tab
  // leaves) lets go of it: its keyup will not come here.
  const handleBlur = (event: FocusEvent<HTMLButtonElement>) => {
    const midi = midiOf(event.currentTarget);
    releaseKeyboard((held) => held === midi, performance.now());
  };

  const handleFocus = (event: FocusEvent<HTMLButtonElement>) => {
    const midi = midiOf(event.currentTarget);
    setTabStop(midi);
    scrollTo(stretchOf({ from: midi, to: midi }), 'reveal');
  };

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (isDisabled) return;
    const midi = midiOf(event.currentTarget);
    const at = pressTime(event.nativeEvent);
    // No pointer behind the click (`detail` 0). With `onDown`, Enter and
    // Space make none (their keydown and keyup are prevented and reported
    // themselves), so this is assistive technology activating the key: a
    // press and its release at once.
    if (event.detail === 0 && onDown) {
      event.preventDefault();
      // Belt and braces: a key that Enter or Space holds is pressed already.
      if ([...keyboardHeld.current.values()].includes(midi)) return;
      const press = { at, source: 'key:Click', pointerType: 'keyboard' } as const;
      onDown(midi, press);
      onUp?.(midi, press);
      return;
    }
    // Without `onDown`: Enter, Space or assistive technology.
    if (event.detail === 0) {
      const code = activationKey.current ?? 'Enter';
      activationKey.current = null;
      onPress?.(midi, { at, source: `key:${code}`, pointerType: 'keyboard' });
      return;
    }
    // A pointer's click. With `onDown` the pointer was reported when it went
    // down, and the click says nothing new.
    if (onDown) return;
    const native = event.nativeEvent as Partial<globalThis.PointerEvent>;
    const last = lastPointer.current.get(midi);
    const pointerId =
      typeof native.pointerId === 'number' && native.pointerId >= 0
        ? native.pointerId
        : (last?.pointerId ?? 1);
    const pointerType =
      native.pointerType === 'mouse' ||
      native.pointerType === 'pen' ||
      native.pointerType === 'touch'
        ? native.pointerType
        : (last?.pointerType ?? 'mouse');
    onPress?.(midi, { at, source: `pointer:${pointerId}`, pointerType });
  };

  const marked = (key: PianoKeyLayout) =>
    markedRange !== undefined &&
    key.midi >= Math.min(markedRange.from, markedRange.to) &&
    key.midi <= Math.max(markedRange.from, markedRange.to);

  return (
    <div
      ref={boxRef}
      role="group"
      aria-label={ariaLabel}
      className={cn('ratio-piano', className)}
      data-layout={layout}
      data-size={size}
      data-glide={glide ? 'true' : undefined}
      data-overflowing={overflowing ? 'true' : undefined}
      data-disabled={isDisabled ? 'true' : undefined}
      data-testid={testId}
      style={
        {
          '--piano-whites': whites,
          '--piano-key-min': `${minKeyWidth}px`,
          '--piano-key-max': `${maxKeyWidth}px`,
        } as CSSProperties
      }
      onContextMenu={(event) => event.preventDefault()}
    >
      <div ref={stripRef} className="ratio-piano__keys">
        {keys.map((key) => {
          const name = keyName(key.midi);
          const label = keyLabel?.(key.midi);
          return (
            <button
              key={key.midi}
              type="button"
              className="ratio-piano__key"
              aria-label={name}
              disabled={isDisabled}
              tabIndex={key.midi === currentStop ? 0 : -1}
              data-midi={key.midi}
              data-key-name={name}
              data-black={key.black ? 'true' : undefined}
              data-lit={litKeys.get(key.midi)}
              data-down={
                downKeys.has(key.midi) || keyboardDown.has(key.midi)
                  ? still
                    ? 'still'
                    : 'moved'
                  : undefined
              }
              data-marked={marked(key) ? 'true' : undefined}
              style={{
                left: `${(key.x / whites) * 100}%`,
                width: `${((key.black ? BLACK_KEY_WIDTH : 1) / whites) * 100}%`,
              }}
              onPointerDown={handlePointerDown}
              onPointerEnter={handlePointerEnter}
              onPointerUp={handlePointerEnd}
              onPointerCancel={handlePointerEnd}
              onPointerLeave={handlePointerEnd}
              onKeyDown={handleKeyDown}
              onKeyUp={handleKeyUp}
              onBlur={handleBlur}
              onFocus={handleFocus}
              onClick={handleClick}
            >
              {markMiddleC && key.midi === MIDDLE_C && (
                <span
                  aria-hidden="true"
                  className="ratio-piano__middle-c"
                  data-testid={testId ? `${testId}-middle-c` : undefined}
                />
              )}
              {label !== undefined && label !== null && (
                <span aria-hidden="true" className="ratio-piano__label">
                  {label}
                </span>
              )}
            </button>
          );
        })}
      </div>
      {overflowing && (
        <span
          className="ratio-piano__hint"
          data-testid={testId ? `${testId}-scroll-hint` : undefined}
        >
          {text.scrollHint}
        </span>
      )}
    </div>
  );
}
