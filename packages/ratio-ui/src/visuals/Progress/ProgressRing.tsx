// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import type React from 'react';
import { progressFraction, resolveColor, type ProgressColor } from './progress';
import './Progress.css';

type ProgressRingProps = {
  value: number;
  max?: number;
  color?: ProgressColor;
  size?: number;
  strokeWidth?: number;
  roundCaps?: boolean;
  label?: string;
  className?: string;
  children?: React.ReactNode;
};

export const ProgressRing: React.FC<ProgressRingProps> = ({
  value,
  max = 100,
  color = 'primary',
  size = 120,
  strokeWidth = 8,
  roundCaps = false,
  label,
  className = '',
  children,
}) => {
  const pct = progressFraction(value, max);
  const resolvedColor = resolveColor(color);
  const r = (size - strokeWidth) / 2;
  const C = 2 * Math.PI * r;
  const offset = C - pct * C;

  return (
    <div
      role="meter"
      aria-label={label ?? `${value} of ${max}`}
      aria-valuenow={Math.min(Math.max(value, 0), max)}
      aria-valuemin={0}
      aria-valuemax={max}
      className={`relative inline-flex items-center justify-center ${className}`.trim()}
      style={{ width: size, height: size }}
    >
      {/* biome-ignore lint/a11y/noSvgWithoutTitle: inside the labelled role="meter", whose children are presentational */}
      <svg
        width={size}
        height={size}
        className="-rotate-90"
      >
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
      </svg>
      {children && (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          {children}
        </div>
      )}
    </div>
  );
};

