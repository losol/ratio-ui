// @eventuras/ratio-ui-music · presentational music controls for ratio-ui
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

'use client';

import { Button } from '@eventuras/ratio-ui/core/Button';

/** The words of the toggle. */
export interface PlayToggleLabels {
  /** Shown while stopped. @default 'Play' */
  play?: string;
  /** Shown while playing. @default 'Stop' */
  stop?: string;
}

export interface PlayToggleProps {
  /** Whether the music is playing now: the button then says Stop. */
  playing: boolean;
  /** The button was pressed: start or stop, as `playing` says. */
  onPress: () => void;
  /** The words of the button. */
  labels?: PlayToggleLabels;
  /**
   * The size of the button, as ratio-ui's `Button` sizes it.
   * @default 'md'
   */
  size?: 'sm' | 'md' | 'lg';
  /** Shows the button, and does not press it. @default false */
  isDisabled?: boolean;
  /** Added to the button. */
  className?: string;
  /** Set on the button. */
  testId?: string;
}

const DEFAULT_LABELS: Required<PlayToggleLabels> = {
  play: 'Play',
  stop: 'Stop',
};

/**
 * A button that starts and stops the music. It is ratio-ui's `Button`: the
 * primary style while stopped, the secondary style while playing, with a ▶
 * or a ■ before the words.
 *
 * It has no `aria-pressed`: the words already say what a press does, and a
 * toggle that also announces itself as pressed would give two signals.
 *
 * Needs ratio-ui's stylesheet, and `@eventuras/ratio-ui` as a peer. It has no
 * motion of its own.
 *
 * @example
 * ```tsx
 * <PlayToggle playing={playing} onPress={() => setPlaying((on) => !on)} />
 * ```
 *
 * @beta This component is experimental — prop shape may change before release.
 */
export function PlayToggle({
  playing,
  onPress,
  labels,
  size = 'md',
  isDisabled = false,
  className,
  testId,
}: Readonly<PlayToggleProps>) {
  const text = { ...DEFAULT_LABELS, ...labels };

  return (
    <Button
      variant={playing ? 'secondary' : 'primary'}
      size={size}
      isDisabled={isDisabled}
      className={className}
      testId={testId}
      data-playing={playing ? 'true' : undefined}
      icon={<span aria-hidden="true">{playing ? '■' : '▶'}</span>}
      onPress={() => onPress()}
    >
      {playing ? text.stop : text.play}
    </Button>
  );
}
