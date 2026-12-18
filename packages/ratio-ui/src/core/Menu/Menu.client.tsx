// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

'use client';

// The interactive parts of `Menu`: the root (popover, open state, action
// registry) and the rows, which are React Aria menu items. `Menu.tsx` sorts
// the children into trigger, header and items before they reach the root, and
// attaches the compound statics without the directive, so `<Menu.Link>` works
// from a server component.

import {
  type ReactNode,
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';
import {
  Button as AriaButton,
  type ButtonProps as AriaButtonProps,
  Header as AriaHeader,
  Menu as AriaMenu,
  MenuItem,
  type MenuItemProps,
  MenuSection as AriaMenuSection,
  MenuTrigger as AriaMenuTrigger,
  Popover,
  type PopoverProps,
  Separator as AriaSeparator,
  type Key,
  type Selection,
} from 'react-aria-components';
import { Check, Sun, Moon } from '../../icons';
import { cn } from '../../utils/cn';

const styles = {
  popover: cn(
    'flex flex-col min-w-[280px] max-w-sm origin-top-right overflow-hidden',
    // Shape and elevation come from the --menu-popover-* tokens (tokens/menu.css),
    // so a theme can swap the glow for, say, a hard offset shadow.
    'rounded-(--menu-popover-radius) border border-(--menu-popover-border) shadow-(--menu-popover-shadow)',
    // Pop-in / pop-out animation. React Aria Popover sets
    // `data-entering` / `data-exiting`; we transition opacity +
    // transform from a slightly-scaled, slightly-up state into the
    // resting position for a short editorial pop.
    'transition-[opacity,transform] duration-150 ease-out',
    'data-[entering]:opacity-0 data-[entering]:-translate-y-1 data-[entering]:scale-[0.98]',
    'data-[exiting]:opacity-0 data-[exiting]:-translate-y-1 data-[exiting]:scale-[0.98]',
  ),
  menuItemsList:
    'bg-card focus:outline-hidden p-1.5 min-h-0 flex-1 overflow-y-auto overscroll-contain',
  // Rounded, icon-friendly rows (no per-row borders). `data-current` draws the
  // accent bar + tint for the active row; `group` lets the icon slot follow
  // hover/current color.
  menuItem: cn(
    'cursor-pointer group relative flex w-full items-center gap-[11px] rounded-lg px-[11px] py-[9px]',
    '[font-size:var(--menu-font-size,14px)] [font-weight:var(--menu-font-weight,400)] text-(--text) transition-colors hover:bg-card-hover',
    'focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-(--focus-ring)',
    'data-[current]:text-(--primary) data-[current]:bg-[color-mix(in_oklch,var(--accent)_12%,transparent)]',
    'data-[current]:before:content-[""] data-[current]:before:absolute data-[current]:before:left-[3px]',
    'data-[current]:before:top-2 data-[current]:before:bottom-2 data-[current]:before:w-[3px]',
    'data-[current]:before:rounded-[3px] data-[current]:before:bg-(--accent)',
  ),
  menuItemDanger: cn(
    'text-error-text',
    'hover:bg-[color-mix(in_oklch,var(--error-solid)_14%,transparent)] hover:text-error-text',
  ),
  itemIcon: cn(
    'shrink-0 text-(--text-subtle) transition-colors group-hover:text-(--text)',
    'group-data-[current]:text-(--primary)',
    '[&>svg]:h-[17px] [&>svg]:w-[17px]',
  ),
  itemIconDanger: 'text-error-text group-hover:text-error-text',
  // T2 trigger: outline pill that fills with primary and glows when open;
  // the chevron cap rotates via `in-aria-expanded` (see MenuChevron).
  // Colours, shape, shadow and press feedback come from the --menu-trigger-*
  // tokens (tokens/menu.css), so a theme can restyle the trigger to match its
  // buttons.
  triggerDefault: cn(
    'group inline-flex min-w-[150px] cursor-pointer items-center justify-between gap-3',
    'border-[1.5px] py-2 pl-4 pr-2.5 [font-size:var(--menu-font-size,14px)] font-semibold',
    'rounded-(--menu-trigger-radius) border-(--menu-trigger-border) bg-(--menu-trigger-bg) text-(--menu-trigger-fg)',
    'shadow-(--menu-trigger-shadow) transition-all duration-200',
    'hover:bg-(--menu-trigger-hover-bg) hover:text-(--menu-trigger-hover-fg)',
    // Native :active, not data-pressed: React Aria keeps data-pressed on the
    // trigger while its menu is open, which would hold the press transform.
    'active:[transform:var(--menu-trigger-transform-active)]',
    'focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-(--focus-ring)',
    'aria-expanded:border-(--menu-trigger-open-border) aria-expanded:bg-(--menu-trigger-open-bg) aria-expanded:text-(--menu-trigger-open-fg)',
    'aria-expanded:shadow-(--menu-trigger-open-shadow) aria-expanded:[transform:var(--menu-trigger-open-transform)]',
  ),
  section: '',
  sectionLabel:
    'block px-3 pt-2 pb-1 text-[10.5px] font-bold uppercase tracking-[0.07em] text-(--text-subtle)',
};

type MenuActionsApi = {
  register: (id: string, fn: () => void) => void;
  unregister: (id: string) => void;
};
const MenuActionsContext = createContext<MenuActionsApi>({
  register: () => {},
  unregister: () => {},
});

export type MenuTriggerProps = Omit<AriaButtonProps, 'children' | 'className' | 'testId'> & {
  children: ReactNode;
  /**
   * Extra classes, merged on top of the default pill-shaped primary button
   * (a later class wins a conflict).
   */
  className?: string;
  /**
   * Drop the default pill styling to restyle the trigger from scratch with
   * `className`, e.g. an avatar pill or an icon-only button.
   */
  unstyled?: boolean;
  /**
   * @deprecated Use `data-testid`. Still honoured until the next major.
   * Without either, the trigger carries `data-testid="logged-in-menu-button"`.
   */
  testId?: string;
};

const MenuTrigger = ({
  children,
  className,
  unstyled = false,
  testId,
  ...rest
}: MenuTriggerProps) => (
  <AriaButton
    data-testid={testId ?? 'logged-in-menu-button'}
    {...rest}
    className={cn(!unstyled && styles.triggerDefault, className)}
  >
    {children}
  </AriaButton>
);
MenuTrigger.displayName = 'Menu.Trigger';

export type MenuLinkProps = {
  href: string;
  children: ReactNode;
  /** Leading icon — pass any element; sized to 17px (e.g. `<User />`). */
  icon?: ReactNode;
  /** Mark as the current page — accent bar + tint, `aria-current="page"`. */
  isCurrent?: boolean;
  /** `danger` renders the row in the error color (e.g. "Log out"). */
  variant?: 'default' | 'danger';
  /** @deprecated Use `data-testid`. Still honoured until the next major. */
  testId?: string;
};

const MenuLink = ({
  icon,
  isCurrent,
  variant,
  children,
  testId,
  ...rest
}: MenuLinkProps & MenuItemProps) => (
  <MenuItem
    {...(testId === undefined ? {} : { 'data-testid': testId })}
    {...rest}
    aria-current={isCurrent ? 'page' : undefined}
    data-current={isCurrent || undefined}
    className={cn(styles.menuItem, variant === 'danger' && styles.menuItemDanger)}
  >
    {icon && (
      <span
        aria-hidden
        className={cn(styles.itemIcon, variant === 'danger' && styles.itemIconDanger)}
      >
        {icon}
      </span>
    )}
    <span className="min-w-0 flex-1">{children}</span>
  </MenuItem>
);

export type MenuProps = {
  children: ReactNode;
  /**
   * Where the popover opens relative to the trigger — e.g. `'top end'` for a
   * menu in a sidebar footer. Mirrors React Aria's Popover. @default 'bottom end'
   */
  placement?: PopoverProps['placement'];
  /** Controlled open state. Mirrors React Aria's MenuTrigger. */
  isOpen?: boolean;
  /** Uncontrolled initial open state. */
  defaultOpen?: boolean;
  /** Fires when the menu opens or closes. */
  onOpenChange?: (isOpen: boolean) => void;
  /**
   * Cap the popover height in px. Without it the menu still caps itself to
   * the available viewport space (React Aria) — either way the item list
   * scrolls while the identity header stays pinned. Mirrors React Aria.
   */
  maxHeight?: number;
};

export type MenuButtonProps = {
  id: string;
  children: ReactNode;
  /** Runs when the item is chosen, by pointer, keyboard or touch. */
  onAction?: () => void;
  /** @deprecated Use `onAction`. Still honoured until the next major; `onAction` wins. */
  onClick?: () => void;
  /** Leading icon — pass any element; sized to 17px (e.g. `<LogOut />`). */
  icon?: ReactNode;
  /** `danger` renders the row in the error color (e.g. "Log out"). */
  variant?: 'default' | 'danger';
  /** @deprecated Use `data-testid`. Still honoured until the next major. */
  testId?: string;
};

/** Built-in text of `Menu.ThemeToggle`. Each entry falls back to English. */
export interface MenuThemeToggleLabels {
  /** Shown while dark, to switch to light. @default 'Light theme' */
  light?: string;
  /** Shown while light, to switch to dark. @default 'Dark theme' */
  dark?: string;
}

export type MenuThemeToggleProps = {
  theme?: 'light' | 'dark' | null;
  onThemeChange: (theme: 'light' | 'dark') => void;
  /** @deprecated Use `labels.light`. Still honoured until the next major. */
  lightLabel?: string;
  /** @deprecated Use `labels.dark`. Still honoured until the next major. */
  darkLabel?: string;
  /** Built-in text. Each entry falls back to English. */
  labels?: MenuThemeToggleLabels;
};

/** The root's props: `Menu.tsx` has already found the trigger and the header. */
export type MenuRootProps = Omit<MenuProps, 'children'> & {
  trigger: ReactNode;
  header?: ReactNode;
  /** The menu items. */
  children?: ReactNode;
};

const Menu = ({
  trigger,
  header,
  children,
  placement = 'bottom end',
  isOpen,
  defaultOpen,
  onOpenChange,
  maxHeight,
}: MenuRootProps) => {
  const actionsRef = useRef(new Map<string, () => void>());
  const headerLabelId = useId();

  // The popover is non-modal, so opening the menu doesn't lock scrolling.
  // React Aria's scroll lock sets `overflow: hidden` on the root element;
  // that propagates to the viewport, leaving `position: sticky` chrome with
  // no scrollport, so a sticky navbar drops out of view the moment a menu
  // opens on a scrolled page. A menu has no business freezing the page
  // anyway. The catch: one switch drives both behaviours in usePopover
  // (`isDismissable: !isNonModal`), so dismissal on outside press is ours to
  // handle — below. Escape, blur and scroll still close it via React Aria.
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen ?? false);
  const open = isOpen ?? uncontrolledOpen;
  const triggerRef = useRef<HTMLSpanElement>(null);
  const popoverRef = useRef<HTMLElement>(null);

  const handleOpenChange = (next: boolean) => {
    if (isOpen === undefined) setUncontrolledOpen(next);
    onOpenChange?.(next);
  };

  useEffect(() => {
    if (!open) return;
    const close = () => {
      if (isOpen === undefined) setUncontrolledOpen(false);
      onOpenChange?.(false);
    };
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (popoverRef.current?.contains(target)) return;
      if (triggerRef.current?.contains(target)) {
        // Pressing the trigger while open must close the menu. Left to React
        // Aria the two halves cancel out — its blur-close runs first, then it
        // toggles on press start and opens again — so take the press here and
        // stop it before React sees it. Keyboard activation sends no pointer
        // event and keeps React Aria's own toggle.
        event.preventDefault();
        event.stopPropagation();
        close();
        return;
      }
      close();
    };
    // Capture phase, so a handler that stops propagation can't keep the menu open.
    document.addEventListener('pointerdown', onPointerDown, true);
    return () => document.removeEventListener('pointerdown', onPointerDown, true);
  }, [open, isOpen, onOpenChange]);

  const [api] = useState<MenuActionsApi>(() => ({
    register: (id, fn) => actionsRef.current.set(id, fn),
    unregister: (id) => actionsRef.current.delete(id),
  }));

  return (
    <AriaMenuTrigger isOpen={open} onOpenChange={handleOpenChange}>
      {/* `display: contents` — a hit-testing handle for the trigger, no box of its own. */}
      <span ref={triggerRef} style={{ display: 'contents' }}>
        {trigger}
      </span>
      <Popover
        ref={popoverRef}
        isNonModal
        placement={placement}
        maxHeight={maxHeight}
        className={styles.popover}
      >
        {header && (
          <div id={headerLabelId} className="shrink-0 bg-card">
            {header}
          </div>
        )}
        <MenuActionsContext.Provider value={api}>
          <AriaMenu
            className={styles.menuItemsList}
            // When a Menu.Header is present, point the menu's accessible
            // name at it so screen readers announce the user identity
            // when arrow-keying into the first item, instead of jumping
            // straight past the visually-rendered header.
            aria-labelledby={header ? headerLabelId : undefined}
            onAction={(key) => {
              const fn = actionsRef.current.get(key.toString());
              if (fn) fn();
            }}
          >
            {children}
          </AriaMenu>
        </MenuActionsContext.Provider>
      </Popover>
    </AriaMenuTrigger>
  );
};

const MenuButton = (props: MenuButtonProps & MenuItemProps) => {
  const { register, unregister } = useContext(MenuActionsContext);
  const action = props.onAction ?? props.onClick;

  useEffect(() => {
    if (!action) return;
    register(props.id, action);
    return () => unregister(props.id);
  }, [props.id, action, register, unregister]);

  // The handler fires via the actions registry (registered in the effect
  // above), so neither name reaches the `MenuItem` spread, where React Aria
  // would run `onAction` a second time.
  const { icon, variant, children, testId, onClick, onAction, ...rest } = props;
  void onClick;
  void onAction;
  return (
    <MenuItem
      {...(testId === undefined ? {} : { 'data-testid': testId })}
      {...rest}
      className={cn(styles.menuItem, variant === 'danger' && styles.menuItemDanger)}
    >
      {icon && (
        <span
          aria-hidden
          className={cn(styles.itemIcon, variant === 'danger' && styles.itemIconDanger)}
        >
          {icon}
        </span>
      )}
      <span className="min-w-0 flex-1">{children}</span>
    </MenuItem>
  );
};

const MenuThemeToggle = ({
  theme,
  onThemeChange,
  lightLabel,
  darkLabel,
  labels,
}: MenuThemeToggleProps) => {
  const light = labels?.light ?? lightLabel ?? 'Light theme';
  const dark = labels?.dark ?? darkLabel ?? 'Dark theme';
  const isDark = theme === 'dark';
  const id = useId();
  const { register, unregister } = useContext(MenuActionsContext);

  // Re-register when the handler or theme changes, so the action always
  // toggles from the current theme.
  useEffect(() => {
    register(id, () => onThemeChange(isDark ? 'light' : 'dark'));
    return () => unregister(id);
  }, [id, register, unregister, onThemeChange, isDark]);

  return (
    <MenuItem id={id} className={styles.menuItem}>
      <span className="flex items-center gap-2">
        {isDark ? (
          <Sun className="w-5 h-5" aria-hidden="true" />
        ) : (
          <Moon className="w-5 h-5" aria-hidden="true" />
        )}
        {isDark ? light : dark}
      </span>
    </MenuItem>
  );
};

export type MenuSectionProps = {
  /** Uppercase eyebrow label above the section's items (e.g. "Language"). */
  label?: string;
  children: ReactNode;
  /**
   * Make the section selectable — selected `Menu.Option`s get a check mark.
   * Mirrors React Aria's section-level selection.
   */
  selectionMode?: 'single' | 'multiple';
  /** Controlled selection (the set of active option `id`s). */
  selectedKeys?: Iterable<Key>;
  /** Uncontrolled initial selection. */
  defaultSelectedKeys?: Iterable<Key>;
  /** Mirrors React Aria: `Selection` is `'all' | Set<Key>`. */
  onSelectionChange?: (keys: Selection) => void;
  /** Forbid clearing the last selected option — "exactly one". */
  disallowEmptySelection?: boolean;
  /**
   * Whether picking an option closes the menu. Set `false` for pickers the
   * user may want to compare (e.g. themes) without reopening. Mirrors React
   * Aria. @default true
   */
  shouldCloseOnSelect?: boolean;
  className?: string;
};

/**
 * Group of menu items with an optional uppercase eyebrow label. Pass
 * `selectionMode` to make the section selectable — pair it with
 * {@link MenuOption} rows, which render a check mark when selected
 * (the language-picker / view-as pattern in user menus).
 *
 * @beta API may evolve before release.
 */
const MenuSection = ({ label, children, className, ...selection }: MenuSectionProps) => (
  <AriaMenuSection {...selection} className={cn(styles.section, className)}>
    {label && <AriaHeader className={styles.sectionLabel}>{label}</AriaHeader>}
    {children}
  </AriaMenuSection>
);
MenuSection.displayName = 'Menu.Section';

export type MenuOptionProps = Omit<
  MenuItemProps,
  'id' | 'children' | 'isDisabled' | 'textValue' | 'className' | 'testId'
> & {
  /** Identity within the selectable section — reported in `selectedKeys`. */
  id: string;
  children: ReactNode;
  /** Disable just this option. */
  isDisabled?: boolean;
  /** Plain-text value for typeahead when `children` isn't plain text. */
  textValue?: string;
  /** @deprecated Use `data-testid`. Still honoured until the next major. */
  testId?: string;
};

/**
 * Selectable row for a `Menu.Section` with `selectionMode` — shows a
 * primary-colored check mark when selected.
 *
 * @beta API may evolve before release.
 */
const MenuOption = ({ id, children, isDisabled, textValue, testId, ...rest }: MenuOptionProps) => (
  <MenuItem
    {...rest}
    id={id}
    isDisabled={isDisabled}
    textValue={textValue ?? (typeof children === 'string' ? children : undefined)}
    className={styles.menuItem}
    {...(testId === undefined ? {} : { 'data-testid': testId })}
  >
    {({ isSelected }) => (
      <>
        <span className="min-w-0 flex-1 truncate">{children}</span>
        {isSelected && (
          <Check aria-hidden="true" className="ml-2 h-4 w-4 shrink-0 text-(--primary)" />
        )}
      </>
    )}
  </MenuItem>
);
MenuOption.displayName = 'Menu.Option';

export type MenuSeparatorProps = {
  className?: string;
};

/**
 * Semantic divider between menu regions (announced as a separator, not just
 * drawn) — e.g. before a "Log out" action. Wraps React Aria's `Separator`.
 *
 * @beta API may evolve before release.
 */
const MenuSeparator = ({ className }: MenuSeparatorProps) => (
  <AriaSeparator className={cn('mx-2 my-1.5 h-px border-0 bg-border-1 opacity-70', className)} />
);
MenuSeparator.displayName = 'Menu.Separator';

export {
  Menu as MenuRoot,
  MenuButton,
  MenuLink,
  MenuOption,
  MenuSection,
  MenuSeparator,
  MenuThemeToggle,
  MenuTrigger,
};
