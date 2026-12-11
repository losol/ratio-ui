// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import type React from 'react';
import {
  progressFraction,
  resolveColor,
  thresholdColor,
  type ProgressColor,
  type ProgressRingThreshold,
} from './progress';
import './Progress.css';

/** How far a threshold's mark reaches past each edge of the ring, in px. */
const MARK_OVERHANG = 3;
/** The width of the mark's tick, in px. The notch it sits in is three times that. */
const MARK_WIDTH = 2;

export type ProgressRingProps = {
  value: number;
  max?: number;
  /** The fill's colour until a threshold takes over. */
  color?: ProgressColor;
  /**
   * Points on the ring where something changes. A threshold with a `color`
   * recolours the fill once the value reaches it: the one with the highest
   * `from` at or below the current fraction wins. A threshold with `mark`
   * draws a tick there, reached or not. A pass mark at 80 %:
   * `[{ from: 0.8, color: 'success', mark: true }]`.
   *
   * Colour alone tells some readers nothing: say the outcome in the ring's
   * content or in `valueText` too.
   * @beta
   */
  thresholds?: ProgressRingThreshold[];
  /**
   * What a screen reader says instead of the bare number: "4 of 5 correct,
   * passed".
   * @beta
   */
  valueText?: string;
  size?: number;
  strokeWidth?: number;
  roundCaps?: boolean;
  /**
   * Accessible name: "Wellbeing". Without it, or `aria-labelledby`, the ring
   * is named "{value} of {max}".
   */
  'aria-label'?: string;
  /** The id of a visible element that names the ring. Takes precedence over `aria-label`. */
  'aria-labelledby'?: string;
  /**
   * Accessible name.
   * @deprecated Use `aria-label` instead. `label` will be removed in 3.0.
   */
  label?: string;
  className?: string;
  children?: React.ReactNode;
};

export const ProgressRing: React.FC<ProgressRingProps> = ({
  value,
  max = 100,
  color = 'primary',
  thresholds,
  valueText,
  size = 120,
  strokeWidth = 8,
  roundCaps = false,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  label,
  className = '',
  children,
}) => {
  const pct = progressFraction(value, max);
  const fraction = max > 0 ? value / max : 0;
  const resolvedColor = resolveColor(thresholdColor(fraction, color, thresholds));
  const marks = (thresholds ?? []).filter((t) => t.mark);
  // A mark reaches past both edges of the ring, so it shows on the track
  // and on the fill alike. The ring gives up that much of its radius.
  const r = (size - strokeWidth) / 2 - (marks.length > 0 ? MARK_OVERHANG : 0);
  const C = 2 * Math.PI * r;
  const offset = C - pct * C;
  const markReach = strokeWidth / 2 + MARK_OVERHANG;

  return (
    <div
      role="meter"
      aria-labelledby={ariaLabelledBy}
      aria-label={ariaLabelledBy ? undefined : (ariaLabel ?? label ?? `${value} of ${max}`)}
      aria-valuenow={Math.min(Math.max(value, 0), max)}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuetext={valueText}
      className={`relative inline-flex items-center justify-center ${className}`.trim()}
      style={{ width: size, height: size }}
    >
      {/* biome-ignore lint/a11y/noSvgWithoutTitle: inside the labelled role="meter", whose children are presentational */}
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--color-neutral-100, #e5e7eb)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={resolvedColor}
          strokeWidth={strokeWidth}
          strokeLinecap={roundCaps ? 'round' : 'butt'}
          strokeDasharray={C}
          strokeDashoffset={offset}
          // Sweeps in from empty on mount with a CSS animation (Progress.css),
          // so this renders on the server with no client code.
          className="ratio-progress-ring-fill"
          style={
            {
              '--progress-circumference': C,
              transition: 'stroke-dashoffset 1.2s cubic-bezier(0.4, 0, 0.2, 1)',
            } as React.CSSProperties
          }
        />
        {marks.map((t) => {
          // The svg is turned a quarter back, so angle 0 is the top.
          const angle = Math.min(Math.max(t.from, 0), 1) * 2 * Math.PI;
          const at = (radius: number) => ({
            x: size / 2 + radius * Math.cos(angle),
            y: size / 2 + radius * Math.sin(angle),
          });
          const inner = at(r - strokeWidth / 2);
          const outer = at(r + strokeWidth / 2);
          const from = at(r - markReach);
          const to = at(r + markReach);
          return (
            <g key={t.from} data-threshold-mark={t.from}>
              {/* A notch in the ring, so the tick has the page behind it on
                  the track and on any fill, in a light theme and a dark. */}
              <line
                x1={inner.x}
                y1={inner.y}
                x2={outer.x}
                y2={outer.y}
                stroke="var(--surface)"
                strokeWidth={MARK_WIDTH * 3}
              />
              <line
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                stroke="var(--text)"
                strokeWidth={MARK_WIDTH}
              />
            </g>
          );
        })}
      </svg>
      {children && (
        <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
      )}
    </div>
  );
};
