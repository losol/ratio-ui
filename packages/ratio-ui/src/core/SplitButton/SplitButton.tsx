// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

'use client';

import type React from 'react';
import type { ReactNode } from 'react';
import {
  Button as AriaButton,
  Menu as AriaMenu,
  MenuItem,
  MenuTrigger,
  Popover,
} from 'react-aria-components';
import { ChevronDown, LoaderCircle } from '../../icons';
import { cn } from '../../utils/cn';
import { buttonSizes, buttonStyles } from '../Button/buttonStyles';

export interface SplitButtonAction {
  id: string;
  label: string;
  onClick: () => void;
  icon?: ReactNode;
}

/** Built-in text of `SplitButton`. Each entry falls back to English. */
export interface SplitButtonLabels {
  /** Name of the button that opens the secondary actions. @default 'More actions' */
  more?: string;
}

type SplitButtonOwnProps = {
  /** Primary action label */
  children: ReactNode;
  /** Primary action click handler */
  onClick: () => void;
  /** Secondary actions shown in dropdown */
  actions: SplitButtonAction[];
  /** Button variant */
  variant?: keyof typeof buttonStyles;
  /** Button size */
  size?: keyof typeof buttonSizes;
  /** Show loading spinner on primary button */
  loading?: boolean;
  /** Disable the button */
  disabled?: boolean;
  /** Icon to show before primary label */
  icon?: ReactNode;
  /** @deprecated Use `data-testid`. Still honoured until the next major. */
  testId?: string;
  /** Built-in text. Each entry falls back to English. */
  labels?: SplitButtonLabels;
};

/** The root is a `div`: `id`, `className`, `data-*` and `aria-*` land on it. */
export type SplitButtonProps = Omit<React.ComponentProps<'div'>, keyof SplitButtonOwnProps> &
  SplitButtonOwnProps;

const menuItemStyles =
  'cursor-pointer flex w-full items-center gap-2 px-3 py-2 hover:bg-card-hover text-(--text) outline-none focus-visible:outline-hidden';

const menuStyles =
  'min-w-48 origin-top-right bg-card border border-border-1 shadow-(--popover-shadow) rounded-lg overflow-hidden';

export function SplitButton({
  children,
  onClick,
  actions,
  variant = 'outline',
  size = 'md',
  loading = false,
  disabled = false,
  icon,
  testId,
  labels,
  className,
  ...rest
}: Readonly<SplitButtonProps>) {
  const isDisabled = disabled || loading;
  const sizeClasses = buttonSizes[size];
  const variantClasses = buttonStyles[variant];

  // Extract padding from size for consistent styling (only px- and py- classes)
  const paddingClasses = sizeClasses
    .split(' ')
    .filter((c) => c.startsWith('px-') || c.startsWith('py-'))
    .join(' ');
  const textClass = sizeClasses.split(' ').find((c) => c.startsWith('text-')) ?? '';

  // Both halves keep the variant's --button-radius; only the seam between
  // them is squared, so the pair reads as one button in every theme.
  const baseClasses = `${variantClasses} ${textClass}`;
  const disabledClasses = isDisabled ? 'opacity-75 cursor-not-allowed' : '';

  return (
    <div
      {...rest}
      className={cn('inline-flex rounded-[var(--button-radius,9999px)] overflow-hidden', className)}
      {...(testId === undefined ? {} : { 'data-testid': testId })}
    >
      {/* Primary action button */}
      <button
        type="button"
        onClick={onClick}
        disabled={isDisabled}
        className={`${baseClasses} ${paddingClasses} ${disabledClasses} rounded-r-none border-r-0 flex items-center gap-2`}
      >
        {loading ? (
          <LoaderCircle className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
        ) : (
          icon && <span className="shrink-0">{icon}</span>
        )}
        <span>{children}</span>
      </button>

      {/* Dropdown trigger */}
      <MenuTrigger>
        <AriaButton
          aria-label={labels?.more ?? 'More actions'}
          isDisabled={isDisabled}
          className={`${baseClasses} px-2 ${disabledClasses} rounded-l-none border-l border-l-gray-400/30 flex items-center`}
        >
          <ChevronDown className="h-4 w-4" aria-hidden="true" />
        </AriaButton>
        <Popover placement="bottom end">
          <AriaMenu
            className={menuStyles}
            onAction={(key) => {
              const action = actions.find((a) => a.id === key);
              if (action) action.onClick();
            }}
          >
            {actions.map((action) => (
              <MenuItem key={action.id} id={action.id} className={menuItemStyles}>
                {action.icon && <span className="shrink-0">{action.icon}</span>}
                <span>{action.label}</span>
              </MenuItem>
            ))}
          </AriaMenu>
        </Popover>
      </MenuTrigger>
    </div>
  );
}
