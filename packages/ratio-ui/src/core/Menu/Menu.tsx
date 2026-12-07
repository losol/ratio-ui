// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

// No 'use client' here, and that is the point — see `core/Navbar/index.tsx`.
// The interactive parts live in `Menu.client.tsx`. This module attaches the
// compound statics onto plain local functions, so `<Menu.Link>` is a valid
// element type in a server component, and it holds the presentational parts
// (`Menu.Chevron`, `Menu.Header` and its slots), which render on the server.
//
// It also sorts the children into trigger, header and items before they reach
// the client root. That has to happen here: children a server component passes
// to a client component arrive there as lazy elements, so the root could not
// recognise `<Menu.Trigger>` by `child.type`. Here both sides hold the same
// reference, on the server and on the client.

import { Children, isValidElement, type ReactElement, type ReactNode } from 'react';
import { ChevronDown } from '../../icons';
import { cn } from '../../utils/cn';
import {
  MenuButton,
  MenuLink,
  MenuOption,
  MenuRoot,
  MenuSection,
  MenuSeparator,
  MenuThemeToggle,
  MenuTrigger,
  type MenuProps,
} from './Menu.client';

export type {
  MenuProps,
  MenuTriggerProps,
  MenuLinkProps,
  MenuButtonProps,
  MenuSectionProps,
  MenuOptionProps,
  MenuSeparatorProps,
  MenuThemeToggleLabels,
  MenuThemeToggleProps,
} from './Menu.client';

/**
 * Convenience: the chevron used by the default trigger pattern. Exported
 * so consumers can drop it into a custom `Menu.Trigger` without having to
 * reach into `../icons` themselves.
 */
const MenuChevron = ({ className }: { className?: string }) => (
  <span
    aria-hidden="true"
    className={cn(
      // The "cap": a small circle that carries the chevron. It rotates and
      // brightens when the trigger it sits in is expanded (menu open).
      'flex h-6 w-6 shrink-0 items-center justify-center rounded-pill',
      'bg-(--menu-chevron-bg)',
      'transition-all duration-300 in-aria-expanded:rotate-180 in-aria-expanded:bg-(--menu-chevron-open-bg)',
      className,
    )}
  >
    {/* Sized relative to the cap so consumer overrides of the wrapper scale the icon too. */}
    <ChevronDown className="h-[62.5%] w-[62.5%]" strokeWidth={2.4} />
  </span>
);
MenuChevron.displayName = 'Menu.Chevron';

// ── Menu.Header (beta) ────────────────────────────────────────────
//
// Identity block at the top of a user-menu dropdown. Composes the
// `Avatar` (or any leading node) with three meta slots — Name, Email,
// Role — into a flex row above a hairline border.

interface MenuHeaderSlotProps {
  children?: ReactNode;
  className?: string;
}

/**
 * Display name for the user-menu identity header. Serif, mid-weight,
 * `--text` color, ellipsised when it overflows the meta column.
 *
 * @beta API may evolve before release.
 */
const MenuHeaderName = ({ children, className }: MenuHeaderSlotProps) => (
  <h4
    className={cn(
      'font-serif font-semibold text-[16px] leading-tight tracking-tight',
      'text-(--text) m-0 truncate',
      className,
    )}
  >
    {children}
  </h4>
);
MenuHeaderName.displayName = 'Menu.Header.Name';

/**
 * Secondary line in the identity header — typically the user's email.
 * Sans, small, muted, ellipsised.
 *
 * @beta API may evolve before release.
 */
const MenuHeaderEmail = ({ children, className }: MenuHeaderSlotProps) => (
  <p
    className={cn(
      'text-[12.5px] text-(--text-muted) m-0 truncate mt-0.5',
      className,
    )}
  >
    {children}
  </p>
);
MenuHeaderEmail.displayName = 'Menu.Header.Email';

/**
 * Optional role / permission chip beneath the name + email — an outline
 * accent badge in caps. Use for short labels like "Admin", "Owner", or
 * org-role descriptors.
 *
 * @beta API may evolve before release.
 */
const MenuHeaderRole = ({ children, className }: MenuHeaderSlotProps) => (
  <span
    className={cn(
      'self-start mt-2 inline-flex items-center px-2.5 py-0.5 rounded-pill',
      'text-[10px] uppercase tracking-[0.06em] font-bold',
      'text-(--accent) border border-(--accent)',
      className,
    )}
  >
    {children}
  </span>
);
MenuHeaderRole.displayName = 'Menu.Header.Role';

const META_SLOTS = new Set<unknown>([MenuHeaderName, MenuHeaderEmail, MenuHeaderRole]);

/**
 * Identity block for the top of a user-menu dropdown. Composes a
 * leading node (typically `<Avatar>`) with the meta slots
 * `Menu.Header.Name`, `Menu.Header.Email`, and `Menu.Header.Role`.
 *
 * The component walks its children and groups the meta slots into a
 * flex column to the right of any non-meta children, so consumers
 * write the natural reading order without wrapping the meta column
 * themselves.
 *
 * @beta API may evolve before release.
 *
 * @example
 * ```tsx
 * <Menu.Header>
 *   <Avatar name="Leo Losen" size="lg" />
 *   <Menu.Header.Name>Leo Losen</Menu.Header.Name>
 *   <Menu.Header.Email>leo@losen.com</Menu.Header.Email>
 *   <Menu.Header.Role>Admin</Menu.Header.Role>
 * </Menu.Header>
 * ```
 */
const MenuHeader = ({ children, className }: MenuHeaderSlotProps) => {
  const childArray = Children.toArray(children);
  const meta: ReactNode[] = [];
  const lead: ReactNode[] = [];
  for (const child of childArray) {
    if (isValidElement(child) && META_SLOTS.has(child.type)) {
      meta.push(child);
    } else {
      lead.push(child);
    }
  }

  return (
    <div
      className={cn(
        'flex items-center gap-3.5 px-4 py-4',
        'border-b border-border-1',
        className,
      )}
    >
      {lead}
      {meta.length > 0 && <div className="flex flex-col min-w-0 flex-1">{meta}</div>}
    </div>
  );
};
MenuHeader.displayName = 'Menu.Header';

/**
 * The `Menu` root, as consumers render it. Splits the children:
 *   - first <Menu.Trigger>  → React Aria's button (next to the popover)
 *   - first <Menu.Header>   → inside the popover but OUTSIDE the menu list
 *                             (it's not a navigable item; React Aria's Menu
 *                             strips non-MenuItem children)
 *   - everything else       → menu items
 */
function MenuShell({ children, ...rest }: MenuProps): ReactElement {
  let trigger: ReactNode = null;
  let header: ReactNode = null;
  const items: ReactNode[] = [];
  for (const child of Children.toArray(children)) {
    if (isValidElement(child)) {
      if (child.type === MenuTrigger) {
        if (trigger === null) trigger = child;
        continue;
      }
      if (child.type === MenuHeader) {
        if (header === null) header = child;
        continue;
      }
    }
    items.push(child);
  }
  if (trigger === null) {
    throw new Error(
      'Menu requires a <Menu.Trigger> child. Wrap the trigger label/content in <Menu.Trigger>...</Menu.Trigger>.',
    );
  }
  return (
    <MenuRoot {...rest} trigger={trigger} header={header}>
      {items}
    </MenuRoot>
  );
}
MenuShell.displayName = 'Menu';

const Menu = Object.assign(MenuShell, {
  Trigger: MenuTrigger,
  Chevron: MenuChevron,
  Link: MenuLink,
  Button: MenuButton,
  Section: MenuSection,
  Option: MenuOption,
  Separator: MenuSeparator,
  ThemeToggle: MenuThemeToggle,
  Header: Object.assign(MenuHeader, {
    Name: MenuHeaderName,
    Email: MenuHeaderEmail,
    Role: MenuHeaderRole,
  }),
});

export default Menu;
