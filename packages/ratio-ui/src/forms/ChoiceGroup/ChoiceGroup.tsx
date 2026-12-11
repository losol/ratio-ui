// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

// No 'use client' here: this module attaches the compound statics onto a
// plain local function, so `<ChoiceGroup.Item>` is a valid element type in a
// server component (see `core/Menu/Menu.tsx`). The parts that need React
// Aria or context live in `ChoiceGroup.client.tsx`; the indicator is drawn
// with CSS alone and renders on the server.

import { Check } from '../../icons';
import { cn } from '../../utils/cn';
import {
  ChoiceGroupDescription,
  ChoiceGroupErrorMessage,
  ChoiceGroupItem,
  ChoiceGroupItemDescription,
  ChoiceGroupItemLabel,
  ChoiceGroupItemMeta,
  ChoiceGroupItemStatus,
  ChoiceGroupLabel,
  ChoiceGroupRoot,
  type ChoiceGroupProps,
} from './ChoiceGroup.client';

export type {
  ChoiceGroupErrorMessageProps,
  ChoiceGroupItemProps,
  ChoiceGroupLabelProps,
  ChoiceGroupMultipleProps,
  ChoiceGroupProps,
  ChoiceGroupSelectionMode,
  ChoiceGroupSingleProps,
  ChoiceGroupTextProps,
} from './ChoiceGroup.client';

export interface ChoiceGroupIndicatorProps {
  className?: string;
}

/**
 * The mark that shows whether an item is picked: a radio's dot in a group
 * with one answer, a checkbox's tick in a group with several. Decoration;
 * the item itself is the control. Leave it out for tiles whose frame and
 * tone say enough.
 */
const ChoiceGroupIndicator = ({ className }: ChoiceGroupIndicatorProps) => (
  <span
    aria-hidden="true"
    className={cn(
      'col-start-1 row-start-1 me-3 mt-px flex h-4.5 w-4.5 shrink-0 items-center justify-center',
      'rounded-pill in-data-[selection-mode=multiple]:rounded-sm',
      // Hollow at rest; picked, it fills with the item's accent.
      'border-2 border-(--choice-mark) text-(--choice-on-accent)',
      'group-data-selected/choice:border-(--choice-accent) group-data-selected/choice:bg-(--choice-accent)',
      className,
    )}
  >
    <span className="hidden h-2 w-2 rounded-pill bg-current in-data-[selection-mode=single]:group-data-selected/choice:block" />
    <Check
      className="hidden h-3.5 w-3.5 in-data-[selection-mode=multiple]:group-data-selected/choice:block"
      strokeWidth={3}
    />
  </span>
);
ChoiceGroupIndicator.displayName = 'ChoiceGroup.Indicator';

function ChoiceGroupShell(props: Readonly<ChoiceGroupProps>) {
  return <ChoiceGroupRoot {...props} />;
}
ChoiceGroupShell.displayName = 'ChoiceGroup';

/**
 * ChoiceGroup — a question answered by picking tiles: one of them
 * (`selectionMode="single"`, radios) or any number (`"multiple"`,
 * checkboxes). A form field built on React Aria's `RadioGroup` and
 * `CheckboxGroup`, so it has their keyboard handling, `name`, `isRequired`,
 * `isInvalid` and `isReadOnly`.
 *
 * It is put together from parts. The group takes `ChoiceGroup.Label`,
 * `ChoiceGroup.Description`, `ChoiceGroup.ErrorMessage` and the items, and
 * is a grid whose columns `className` sets. An item takes
 * `ChoiceGroup.Indicator`, `ChoiceGroup.ItemLabel`,
 * `ChoiceGroup.ItemDescription`, `ChoiceGroup.ItemMeta` and
 * `ChoiceGroup.ItemStatus`, or anything else: plain text, an icon, an image.
 *
 * An item's `status` is a verdict on it that shows whether it is picked or
 * not. With `isReadOnly` that makes a reviewed answer: `success` on a picked
 * item is "right", `error` is "wrong", and `success` on one that was not
 * picked is "this was the one". The same props draw the leading option of a
 * poll or a time slot that is nearly full.
 *
 * For a set of buttons that switch a view or a filter, use
 * `ToggleButtonGroup`: those are pressed, not answered.
 *
 * @beta API may change in a minor release.
 *
 * @example
 * ```tsx
 * <ChoiceGroup name="delivery" defaultValue="post" className="sm:grid-cols-2">
 *   <ChoiceGroup.Label>Delivery</ChoiceGroup.Label>
 *   <ChoiceGroup.Item value="post">
 *     <ChoiceGroup.Indicator />
 *     <ChoiceGroup.ItemLabel>By post</ChoiceGroup.ItemLabel>
 *     <ChoiceGroup.ItemDescription>3 to 5 working days</ChoiceGroup.ItemDescription>
 *     <ChoiceGroup.ItemMeta>59 kr</ChoiceGroup.ItemMeta>
 *   </ChoiceGroup.Item>
 *   <ChoiceGroup.Item value="pickup">
 *     <ChoiceGroup.Indicator />
 *     <ChoiceGroup.ItemLabel>Pick up</ChoiceGroup.ItemLabel>
 *     <ChoiceGroup.ItemMeta>Free</ChoiceGroup.ItemMeta>
 *   </ChoiceGroup.Item>
 * </ChoiceGroup>
 * ```
 */
export const ChoiceGroup = Object.assign(ChoiceGroupShell, {
  Label: ChoiceGroupLabel,
  Description: ChoiceGroupDescription,
  ErrorMessage: ChoiceGroupErrorMessage,
  Item: ChoiceGroupItem,
  Indicator: ChoiceGroupIndicator,
  ItemLabel: ChoiceGroupItemLabel,
  ItemDescription: ChoiceGroupItemDescription,
  ItemMeta: ChoiceGroupItemMeta,
  ItemStatus: ChoiceGroupItemStatus,
});
