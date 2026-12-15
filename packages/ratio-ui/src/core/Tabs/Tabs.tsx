// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

'use client';

import React, { type ReactElement } from 'react';
import { Tab, TabList, TabPanel, Tabs as AriaTabs } from 'react-aria-components';
import { cn } from '../../utils/cn';

export type TabItemProps = {
  /**
   * Stable key, and what `selectedKey` addresses. Required when `title` isn't
   * a plain string — otherwise the title serves as the key.
   */
  id?: string;
  /**
   * Visible label. Any node composes here — a status dot beside the text, a
   * count `<Chip>` — but keep some text in it (or pass `aria-label`) so the
   * tab has an accessible name.
   */
  title: React.ReactNode;
  children: React.ReactNode | null;
  /** Disable just this tab (not focusable, not selectable). */
  isDisabled?: boolean;
  /** Accessible name, for a `title` that carries no text of its own. */
  'aria-label'?: string;
  /** Lands on the tab button: `Tabs.Item` renders no element of its own. */
  'data-testid'?: string;
  /** @deprecated Use `data-testid`. Still honoured until the next major. */
  testId?: string;
};

export type TabsSize = 'sm' | 'md';

type TabsOwnProps = {
  children: React.ReactNode;
  defaultSelectedKey?: string;
  selectedKey?: string;
  onSelectionChange?: (key: string) => void;
  /**
   * `'md'` (default) is the page-level tab bar. `'sm'` is the compact bar for
   * filtering what a panel shows — "All · Registrations · Orders" above an
   * activity feed — smaller text, tighter padding, less room above the panel.
   * @default 'md'
   */
  size?: TabsSize;
  className?: string;
};

/** The root is React Aria's `Tabs`: `id`, `data-*` and `aria-*` land on it. */
export type TabsProps = Omit<
  React.ComponentProps<typeof AriaTabs>,
  keyof TabsOwnProps | 'children' | 'className'
> &
  TabsOwnProps;

export interface TabsComponent extends React.FC<TabsProps> {
  Item: React.FC<TabItemProps>;
}

// Chrome-less underline tabs: the active tab's 2px underline overlaps the
// list's hairline rule via -mb-px; inactive tabs are muted text only, and the
// panel has no frame — content sits directly on the surface.
const styles = {
  tabList: 'flex list-none overflow-x-auto border-b border-border-1',
  tab: {
    base: 'flex items-center cursor-pointer outline-none focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-(--focus-ring) transition-colors whitespace-nowrap -mb-px border-b-2',
    selected: 'border-(--primary) text-(--text)',
    notSelected: 'border-transparent text-(--text-muted) hover:text-(--text)',
  },
};

const sizeStyles: Record<TabsSize, { tabList: string; tab: string; panel: string }> = {
  md: { tabList: 'gap-1', tab: 'gap-2 font-semibold py-2.5 px-4', panel: 'pt-4' },
  sm: { tabList: 'gap-0.5', tab: 'gap-1.5 text-sm font-medium py-1.5 px-3', panel: 'pt-3' },
};

/**
 * Collect the `Tabs.Item` children, unwrapping fragments along the way.
 * `React.Children.toArray` flattens arrays but treats a `<>…</>` fragment as a
 * single opaque child — so items wrapped in one produced a lone tab with
 * `title`/`id` of `undefined` (an empty, unlabeled pill) instead of the tabs.
 */
/**
 * Key for a tab and its panel: explicit `id`, else a string `title`. A
 * ReactNode title can't be a key (it would stringify to "[object Object]"),
 * so those fall back to the position — stable while the tabs are, which is
 * why `id` is documented as required there.
 */
function itemKey(item: ReactElement<TabItemProps>, index: number): string {
  const { id, title } = item.props;
  if (id) return id;
  return typeof title === 'string' ? title : `tab-${index}`;
}

function collectItems(children: React.ReactNode): ReactElement<TabItemProps>[] {
  return React.Children.toArray(children).flatMap((child) => {
    if (!React.isValidElement(child)) return [];
    if (child.type === React.Fragment) {
      return collectItems((child.props as { children?: React.ReactNode }).children);
    }
    return [child as ReactElement<TabItemProps>];
  });
}

/**
 * Tabs — accessible tabs built on React Aria's `Tabs`, with token-driven,
 * chrome-less underline styling: a 2px active underline over a hairline rule,
 * muted inactive labels, unframed panels. Provide one or more
 * `<Tabs.Item title="…">…</Tabs.Item>` children (a fragment around them is
 * fine); selection is controllable via `selectedKey` / `onSelectionChange` or
 * uncontrolled via `defaultSelectedKey`.
 *
 * A `title` may be any node — text plus a status dot, a count chip — in which
 * case give the item an `id`, since the title is otherwise what keys it.
 */
export const TabsRoot: React.FC<TabsProps> = ({
  children,
  defaultSelectedKey,
  selectedKey,
  onSelectionChange,
  size = 'md',
  className,
  ...rest
}) => {
  const validChildren = collectItems(children);
  const sized = sizeStyles[size];

  return (
    <AriaTabs
      {...rest}
      className={className}
      defaultSelectedKey={defaultSelectedKey}
      selectedKey={selectedKey}
      onSelectionChange={(key) => onSelectionChange?.(String(key))}
    >
      <TabList className={cn(styles.tabList, sized.tabList)} data-size={size}>
        {validChildren.map((child, index) => {
          const id = itemKey(child, index);
          return (
            <Tab
              key={id}
              id={id}
              isDisabled={child.props.isDisabled}
              aria-label={child.props['aria-label']}
              data-testid={child.props['data-testid'] ?? child.props.testId}
              className={({ isSelected, isDisabled }) =>
                cn(
                  styles.tab.base,
                  sized.tab,
                  isSelected ? styles.tab.selected : styles.tab.notSelected,
                  isDisabled &&
                    'opacity-50 cursor-not-allowed hover:bg-transparent hover:text-(--text-muted)',
                )
              }
            >
              {child.props.title}
            </Tab>
          );
        })}
      </TabList>

      {validChildren.map((child, index) => {
        const id = itemKey(child, index);
        return (
          <TabPanel
            key={id}
            id={id}
            className={cn(
              sized.panel,
              'outline-none focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-(--focus-ring)',
            )}
          >
            {child.props.children}
          </TabPanel>
        );
      })}
    </AriaTabs>
  );
};

export const TabItem: React.FC<TabItemProps> = ({ children }) => <>{children}</>;
