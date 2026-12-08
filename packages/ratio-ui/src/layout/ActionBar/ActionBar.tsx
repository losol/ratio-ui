// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import type { FC, ReactNode } from 'react';

export interface ActionBarProps {
  children: ReactNode;
  className?: string;
}

/**
 * Action bar for grouping page-level actions (save, preview, etc.)
 */
const ActionBarBase: FC<ActionBarProps> = ({ children, className = '' }) => (
  <div
    className={`flex items-center gap-2 rounded-md bg-overlay-hover px-4 py-3 ${className}`}
  >
    {children}
  </div>
);

/**
 * Pushes subsequent children to the right side of the ActionBar
 */
const Spacer = () => <div className="flex-1" />;

export const ActionBar = Object.assign(ActionBarBase, { Spacer });
