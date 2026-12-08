// @eventuras/ratio-ui-music · presentational music controls for ratio-ui
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

'use client';

import { cn } from '@eventuras/ratio-ui/utils';
import { useEffect, useRef } from 'react';

import { scopeTrigger } from '../core';

export interface ScopeProps {
  /**
   * Fills `into` with the latest samples (an AnalyserNode's
   * `getFloatTimeDomainData`) and returns true. Returns false when there is
   * nothing to show yet: the scope draws a flat line.
   */
  read: (into: Float32Array<ArrayBuffer>) => boolean;
  /** Accessible name of the scope, read as an image: "Output waveform". */
  'aria-label': string;
  /** Length of the buffer handed to `read`. @default 2048 */
  bufferSize?: number;
  /** Samples drawn across the width, after the trigger. @default 1024 */
  window?: number;
  /** Multiplier before drawing (an app that keeps its output at 0.3 passes 1/0.3). @default 1 */
  gain?: number;
  /**
   * Where the trace starts. `rising` starts at an upward zero crossing, so a
   * held note stands still; `free` starts at the first sample.
   * @default 'rising'
   */
  trigger?: 'rising' | 'free';
  /** Stop drawing and stop calling `read`; the last frame stays. */
  paused?: boolean;
  /** Class names for the canvas. The height comes from here; the default is 8rem. */
  className?: string;
  /** Becomes `data-testid` on the canvas. */
  testId?: string;
}

/** Frames between two reads of the colours from the computed style. */
const COLOUR_INTERVAL = 60;
/** Share of the half-height a full-scale sample reaches. */
const HEADROOM = 0.9;
/** Width of the trace, in CSS px. */
const TRACE_WIDTH = 2;

interface Colours {
  line: string;
  grid: string;
}

interface Frame {
  samples: Float32Array<ArrayBuffer>;
  /** False until `read` has returned true: the trace is a flat line. */
  live: boolean;
}

const clamp = (value: number) => (Number.isFinite(value) ? Math.max(-1, Math.min(1, value)) : 0);

/**
 * An oscilloscope: the waveform of an `AnalyserNode` (or any other source of
 * samples) drawn on a canvas, one frame per animation frame. It makes no
 * sound and owns no audio.
 *
 * The loop stops while the canvas is off screen or the page is hidden, and
 * ends when the scope unmounts. The trace is live data, not decoration, so it
 * keeps moving when the player asks for reduced motion; an app that wants it
 * still sets `paused`.
 *
 * Needs `music.css`. The canvas is an image to a screen reader (`role="img"`)
 * and is not focusable.
 *
 * @beta
 */
export function Scope({
  read,
  'aria-label': ariaLabel,
  bufferSize = 2048,
  window: windowSize = 1024,
  gain = 1,
  trigger = 'rising',
  paused = false,
  className,
  testId,
}: Readonly<ScopeProps>) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const latest = useRef({ read, bufferSize, windowSize, gain, trigger, paused });
  const controller = useRef<{ sync: () => void } | null>(null);

  useEffect(() => {
    latest.current = { read, bufferSize, windowSize, gain, trigger, paused };
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    let raf = 0;
    let frames = 0;
    let onScreen = true;
    let colours: Colours | null = null;
    let last: Frame = { samples: new Float32Array(0), live: false };
    let size = { width: 0, height: 0, dpr: 1 };

    const readColours = (): Colours => {
      const style = getComputedStyle(canvas);
      return {
        line: style.getPropertyValue('--scope-line').trim() || '#888',
        grid: style.getPropertyValue('--scope-grid').trim() || '#888',
      };
    };

    const draw = () => {
      const ctx = canvas.getContext('2d');
      if (!ctx || size.width === 0 || size.height === 0) return;
      colours ??= readColours();
      const { width, height, dpr } = size;
      const mid = height / 2;
      const { samples, live } = last;
      const { gain: gainNow, trigger: triggerNow } = latest.current;
      // A window longer than the buffer shows the whole buffer.
      const span = Math.max(1, Math.min(latest.current.windowSize, samples.length));

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      ctx.lineWidth = 1;
      ctx.strokeStyle = colours.grid;
      ctx.beginPath();
      ctx.moveTo(0, mid);
      ctx.lineTo(width, mid);
      ctx.stroke();

      const start = live && triggerNow === 'rising' ? scopeTrigger(samples, span) : 0;
      const points = Math.max(2, Math.min(span, Math.round(width * dpr)));
      ctx.lineWidth = TRACE_WIDTH;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = colours.line;
      ctx.beginPath();
      for (let i = 0; i < points; i += 1) {
        const along = i / (points - 1);
        const value = live
          ? clamp((samples[start + Math.floor(along * (span - 1))] ?? 0) * gainNow)
          : 0;
        const y = mid - value * HEADROOM * mid;
        if (i === 0) ctx.moveTo(along * width, y);
        else ctx.lineTo(along * width, y);
      }
      ctx.stroke();
    };

    const frame = () => {
      raf = 0;
      if (!isRunning()) return;
      const now = latest.current;
      if (last.samples.length !== now.bufferSize)
        last = { samples: new Float32Array(now.bufferSize), live: false };
      try {
        last.live = now.read(last.samples);
      } catch {
        last.live = false;
      }
      if (frames % COLOUR_INTERVAL === 0) colours = readColours();
      frames += 1;
      draw();
      raf = requestAnimationFrame(frame);
    };

    const isRunning = () => !latest.current.paused && onScreen && !document.hidden;

    const sync = () => {
      if (isRunning()) {
        if (raf === 0) raf = requestAnimationFrame(frame);
      } else if (raf !== 0) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };
    controller.current = { sync };

    // The canvas follows its CSS box at the device's pixel ratio. Resizing
    // clears a canvas, so the last frame is drawn again.
    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      size = { width, height, dpr };
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      draw();
    };
    resize();

    let resizeObserver: ResizeObserver | undefined;
    if (typeof ResizeObserver === 'function') {
      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(canvas);
    } else {
      window.addEventListener('resize', resize);
    }

    let intersectionObserver: IntersectionObserver | undefined;
    if (typeof IntersectionObserver === 'function') {
      intersectionObserver = new IntersectionObserver((entries) => {
        const entry = entries[entries.length - 1];
        if (!entry) return;
        onScreen = entry.isIntersecting;
        sync();
      });
      intersectionObserver.observe(canvas);
    }

    document.addEventListener('visibilitychange', sync);
    sync();

    return () => {
      if (raf !== 0) cancelAnimationFrame(raf);
      raf = 0;
      controller.current = null;
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: the controller reads `paused` itself; the effect only has to run when it changes
  useEffect(() => {
    controller.current?.sync();
  }, [paused]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={ariaLabel}
      className={cn('ratio-scope', className)}
      data-testid={testId}
    />
  );
}
