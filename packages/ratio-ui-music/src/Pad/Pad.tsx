// @eventuras/ratio-ui-music · presentational music controls for ratio-ui
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

'use client';

import { cn } from '@eventuras/ratio-ui/utils';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';

import { pressTime, type MusicPress } from '../core';

export interface PadProps {
  /** Big visible text: "Tap here", a sound's name. */
  children: ReactNode;
  /** Accessible name when the visible text isn't enough: "1 Ferry horn". It must contain the visible text (WCAG 2.5.3, label in name): "1 Ferry horn" for a pad with the corner "1" and the text "Ferry horn". */
  'aria-label'?: string;
  /** Small corner text: the pad's number or key. It is part of the pad's accessible name, ahead of the text. */
  corner?: ReactNode;
  /** A pointer went down on the pad, or Enter or Space did. Every `onDown` is followed by an `onUp` with the same `source`. */
  onDown?: (press: MusicPress) => void;
  /** The pointer let go or was cancelled, the key came up, or the press was cut short (the window lost focus, the page was hidden, the pad unmounted or was disabled). */
  onUp?: (press: MusicPress) => void;
  /** Shown held (a MIDI note or the app's own key); pointers hold it on their own as well. */
  held?: boolean;
  /** The one chosen among several (the sampler's pad being shaped): `aria-pressed`. */
  selected?: boolean;
  /** Present but quiet: no sound on it, or its sound is missing. Still pressable: a paler face and a dashed border, with text that keeps its contrast. */
  dimmed?: boolean;
  /** 'square' (a grid's pad, aspect 1) or 'wide' (a full-width tap target, ≥120 px, ≥140 px from sm). @default 'square' */
  shape?: 'square' | 'wide';
  /** In the Tab order and pressed by Enter/Space. False when the app listens to the keys on the window. @default true */
  focusable?: boolean;
  /** Ignores presses and keeps its place. Sets `aria-disabled`, so the pad stays visible and findable. @default false */
  isDisabled?: boolean;
  /** Added to the root, the button. */
  className?: string;
  testId?: string;
}

function pointerTypeOf(event: PointerEvent): MusicPress['pointerType'] {
  return event.pointerType === 'touch' || event.pointerType === 'pen' ? event.pointerType : 'mouse';
}

/** Enter and Space press the pad. */
const isActivationKey = (event: KeyboardEvent) => event.key === 'Enter' || event.key === ' ';

/**
 * A big button that reports a press when it goes down and again when it
 * lets go: a tap target, or one pad of a sampler. It makes no sound.
 *
 * Each pointer is its own press, with its own `onDown` and `onUp`, so two
 * fingers are two presses and the pad is held until both are up. The pad
 * captures the pointer: a finger that slides off still ends its press here.
 * With focus, Enter and Space press it too (a key that repeats presses once).
 * A press that never gets its release (the window loses focus, the page is
 * hidden, the pad unmounts or is disabled) is let go with `onUp`.
 *
 * Motion: a held pad shrinks to 95%. For a player who asks for reduced
 * motion only the colour changes.
 *
 * @beta This component is experimental — prop shape may change before release.
 */
export function Pad({
  children,
  'aria-label': ariaLabel,
  corner,
  onDown,
  onUp,
  held = false,
  selected,
  dimmed = false,
  shape = 'square',
  focusable = true,
  isDisabled = false,
  className,
  testId,
}: Readonly<PadProps>) {
  // The pointers and keys that hold the pad now. Refs, because a second
  // event for the same pointer can arrive before the next render.
  const pointers = useRef(new Map<number, MusicPress['pointerType']>());
  const keys = useRef(new Set<string>());
  const [pressed, setPressed] = useState(false);

  // The callbacks as they are now, for the listeners that outlive a render.
  const callbacks = useRef({ onDown, onUp });
  useEffect(() => {
    callbacks.current = { onDown, onUp };
  });

  const sync = useCallback(() => setPressed(pointers.current.size + keys.current.size > 0), []);

  /** Let go of everything held. No pointerup or keyup will come for it. */
  const releaseAll = useCallback(() => {
    if (pointers.current.size + keys.current.size === 0) return;
    const at = performance.now();
    const ended: MusicPress[] = [
      ...[...pointers.current].map(
        ([id, pointerType]): MusicPress => ({ at, source: `pointer:${id}`, pointerType }),
      ),
      ...[...keys.current].map(
        (code): MusicPress => ({ at, source: `key:${code}`, pointerType: 'keyboard' }),
      ),
    ];
    pointers.current.clear();
    keys.current.clear();
    setPressed(false);
    for (const press of ended) callbacks.current.onUp?.(press);
  }, []);

  useEffect(() => {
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
  }, [releaseAll]);

  // A pad that is disabled while held gets no release from the pointer.
  useEffect(() => {
    if (isDisabled) releaseAll();
  }, [isDisabled, releaseAll]);

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (isDisabled) return;
    // A mouse presses with its primary button only; a touch or pen has no other.
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    // No selection, and no focus stolen from the page.
    event.preventDefault();
    // One press for each pointer: a second pointerdown for it is not another.
    if (pointers.current.has(event.pointerId)) return;
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Not every DOM has pointer capture, and a pointer may be gone already.
    }
    const pointerType = pointerTypeOf(event);
    pointers.current.set(event.pointerId, pointerType);
    sync();
    onDown?.({
      at: pressTime(event.nativeEvent),
      source: `pointer:${event.pointerId}`,
      pointerType,
    });
  };

  const handlePointerEnd = (event: PointerEvent<HTMLButtonElement>) => {
    const pointerType = pointers.current.get(event.pointerId);
    if (pointerType === undefined) return;
    pointers.current.delete(event.pointerId);
    try {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    } catch {
      // Already released.
    }
    sync();
    onUp?.({ at: pressTime(event.nativeEvent), source: `pointer:${event.pointerId}`, pointerType });
  };

  // A pointer that is not captured (no capture in this DOM) and leaves the
  // pad gets its pointerup elsewhere. With capture, the pad is still under it.
  const handlePointerLeave = (event: PointerEvent<HTMLButtonElement>) => {
    let captured: boolean;
    try {
      captured = event.currentTarget.hasPointerCapture(event.pointerId);
    } catch {
      captured = false;
    }
    if (!captured) handlePointerEnd(event);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (!isActivationKey(event)) return;
    // No click from Enter or Space: the press is reported here.
    event.preventDefault();
    if (isDisabled || event.repeat) return;
    const code = event.code || (event.key === ' ' ? 'Space' : 'Enter');
    if (keys.current.has(code)) return;
    keys.current.add(code);
    sync();
    onDown?.({ at: pressTime(event.nativeEvent), source: `key:${code}`, pointerType: 'keyboard' });
  };

  const handleKeyUp = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (!isActivationKey(event)) return;
    event.preventDefault();
    const code = event.code || (event.key === ' ' ? 'Space' : 'Enter');
    if (!keys.current.delete(code)) return;
    sync();
    onUp?.({ at: pressTime(event.nativeEvent), source: `key:${code}`, pointerType: 'keyboard' });
  };

  // A key held while focus moves away gets no keyup here.
  const handleBlur = () => {
    if (keys.current.size === 0) return;
    const at = performance.now();
    const ended = [...keys.current];
    keys.current.clear();
    sync();
    for (const code of ended) onUp?.({ at, source: `key:${code}`, pointerType: 'keyboard' });
  };

  // Enter, Space and pointers never get here (their defaults are prevented
  // or their press is reported on pointerdown). A click with no pointer
  // behind it (`detail` 0) is assistive technology activating the pad:
  // a press and its release at once.
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    if (isDisabled || event.detail !== 0) return;
    const at = pressTime(event.nativeEvent);
    const base = { at, source: 'key:Click', pointerType: 'keyboard' } as const;
    onDown?.(base);
    onUp?.(base);
  };

  const isHeld = held || pressed;

  return (
    <button
      type="button"
      className={cn('ratio-pad', className)}
      aria-label={ariaLabel}
      aria-pressed={selected}
      aria-disabled={isDisabled || undefined}
      tabIndex={focusable ? undefined : -1}
      data-shape={shape}
      data-held={isHeld ? 'true' : undefined}
      data-selected={selected ? 'true' : undefined}
      data-dimmed={dimmed ? 'true' : undefined}
      data-disabled={isDisabled ? 'true' : undefined}
      data-testid={testId}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onLostPointerCapture={handlePointerEnd}
      onPointerLeave={handlePointerLeave}
      onMouseDown={(event) => event.preventDefault()}
      onContextMenu={(event) => event.preventDefault()}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      onBlur={handleBlur}
      onClick={handleClick}
    >
      {corner == null ? null : (
        <>
          <span className="ratio-pad__corner">{corner}</span>{' '}
        </>
      )}
      <span className="ratio-pad__label">{children}</span>
    </button>
  );
}
