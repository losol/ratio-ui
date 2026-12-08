// @eventuras/ratio-ui-music · presentational music controls for ratio-ui
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { cn } from '@eventuras/ratio-ui/utils';

/** The words the indicator speaks. */
export interface BeatIndicatorLabels {
  /**
   * What a screen reader hears for the beat now. Nothing is said while stopped.
   * @default (n) => `Beat ${n}`
   */
  beat?: (n: number) => string;
}

export interface BeatIndicatorProps {
  /** Beats in the bar: 4, or 3 in a waltz. */
  beats: number;
  /** The beat heard now, 1-based; `null` when stopped. */
  current: number | null;
  /**
   * True on the instant of a beat (not on its subdivisions), to pulse the dot.
   * Set it for one render per beat. Ignored while `still`, and while stopped.
   * @default false
   */
  onBeat?: boolean;
  /**
   * The count-in before the line: its beats show in their own colour.
   * @default false
   */
  countIn?: boolean;
  /**
   * Do not scale the dot on a beat. The dot still changes colour, and the lit
   * number carries the beat. Reduced motion does the same on its own.
   * @default false
   */
  still?: boolean;
  /** The words the indicator speaks. */
  labels?: BeatIndicatorLabels;
  /** Added to the root. */
  className?: string;
  testId?: string;
}

const DEFAULT_LABELS: Required<BeatIndicatorLabels> = {
  beat: (n) => `Beat ${n}`,
};

/**
 * A dot and the numbers of a bar, 1 to `beats`, with the beat heard now
 * filled. The dot pulses on a beat: 1.25 times its size, 1.5 times on beat 1.
 *
 * The visuals are hidden from assistive technology. One visually hidden span
 * says the current beat, through `labels.beat`. It is not a live region, so a
 * screen reader does not announce every beat; it reads the beat when a user
 * goes to it.
 *
 * Its colours come from the `--beat-*` tokens (tokens/music.css). The root
 * carries `data-beat` (the beat now, absent while stopped) and `data-count-in`.
 *
 * Needs `@eventuras/ratio-ui-music/music.css`. It keeps no state and handles
 * no input, so it needs no client directive.
 *
 * @example
 * ```tsx
 * <BeatIndicator beats={4} current={beat} onBeat={beatNow} />
 * ```
 *
 * @beta This component is experimental — prop shape may change before release.
 */
export function BeatIndicator({
  beats,
  current,
  onBeat = false,
  countIn = false,
  still = false,
  labels,
  className,
  testId,
}: Readonly<BeatIndicatorProps>) {
  const text = { ...DEFAULT_LABELS, ...labels };
  const numbers = Array.from({ length: Math.max(0, Math.floor(beats)) }, (_, index) => index + 1);
  // Accent on beat 1. Nothing pulses while stopped, or while `still`.
  const pulse =
    onBeat && !still && current !== null ? (current === 1 ? 'accent' : 'beat') : undefined;

  return (
    <div
      className={cn('ratio-beat', className)}
      data-testid={testId}
      data-beat={current ?? undefined}
      data-count-in={countIn ? 'true' : undefined}
    >
      {/* Keyed by beat: a new node on each beat restarts the pulse, even when `data-pulse` stays the same. */}
      <span
        key={current ?? 'stopped'}
        aria-hidden="true"
        className="ratio-beat__dot"
        data-pulse={pulse}
      />
      <span aria-hidden="true" className="ratio-beat__numbers">
        {numbers.map((n) => (
          <span
            key={n}
            className="ratio-beat__number"
            data-lit={n === current ? 'true' : undefined}
          >
            {n}
          </span>
        ))}
      </span>
      <span className="ratio-beat__sr">{current === null ? null : text.beat(current)}</span>
    </div>
  );
}
