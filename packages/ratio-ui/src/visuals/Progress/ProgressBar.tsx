// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import React from 'react';
import { progressFraction, resolveColor, type ProgressColor } from './progress';
import './Progress.css';

type ProgressBarProps = {
  value: number;
  max: number;
  color?: ProgressColor;
  height?: number;
  /** Visible label above the bar; it also names the progress bar. */
  label?: string;
  showValue?: boolean;
  className?: string;
  /** Accessible name when there is no visible `label`. */
  'aria-label'?: string;
};

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max,
  color = 'primary',
  height = 8,
  label,
  showValue = true,
  className = '',
  'aria-label': ariaLabel,
}) => {
  const pct = progressFraction(value, max);
  const labelId = React.useId();
  const resolvedColor = resolveColor(color);
  const widthPct = `${pct * 100}%`;

  return (
    <div className={className}>
      {(label || showValue) && (
        <div className="flex justify-between mb-1 text-sm">
          {label && (
            <span id={labelId} className="font-medium text-(--text-muted)">
              {label}
            </span>
          )}
          {showValue && (
            <span className="text-(--text-subtle)">
              {value} / {max}
            </span>
          )}
        </div>
      )}
      <div
        role="progressbar"
        aria-labelledby={label ? labelId : undefined}
        aria-label={label ? undefined : ariaLabel}
        aria-valuenow={Math.min(Math.max(value, 0), max)}
        aria-valuemin={0}
        aria-valuemax={max}
        className="w-full overflow-hidden"
        style={{
          height,
          borderRadius: height / 2,
          background: 'var(--color-neutral-50, #f9fafb)',
        }}
      >
        <div
          // Grows from 0 on mount with a CSS animation and runs later
          // changes through a CSS transition (Progress.css), so this renders
          // on the server with no client code, and reduced motion stops both.
          className="ratio-progress-bar-fill"
          style={{
            width: widthPct,
            height: '100%',
            borderRadius: height / 2,
            background: `linear-gradient(90deg, ${resolvedColor}, color-mix(in srgb, ${resolvedColor} 80%, transparent))`,
          }}
        />
      </div>
    </div>
  );
};
