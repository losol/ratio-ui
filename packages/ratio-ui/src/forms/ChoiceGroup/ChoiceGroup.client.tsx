// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

'use client';

import {
  createContext,
  type ReactNode,
  type Ref,
  useContext,
  useEffect,
  useId,
  useMemo,
  useState,
} from 'react';
import {
  Checkbox as AriaCheckbox,
  CheckboxGroup as AriaCheckboxGroup,
  type CheckboxGroupProps as AriaCheckboxGroupProps,
  type CheckboxProps as AriaCheckboxProps,
  FieldError,
  type FieldErrorProps,
  Radio as AriaRadio,
  RadioGroup as AriaRadioGroup,
  type RadioGroupProps as AriaRadioGroupProps,
  type RadioProps as AriaRadioProps,
  Text,
} from 'react-aria-components';
import type { Status } from '../../tokens/colors';
import { cn } from '../../utils/cn';
import { Label, type LabelProps } from '../common/Label';

export type ChoiceGroupSelectionMode = 'single' | 'multiple';

/** What the two React Aria groups share, less what `ChoiceGroup` types itself. */
type GroupOwn =
  | 'children'
  | 'className'
  | 'style'
  | 'render'
  | 'value'
  | 'defaultValue'
  | 'onChange'
  | 'validate'
  | 'orientation';

interface ChoiceGroupBaseProps
  extends Omit<AriaRadioGroupProps, GroupOwn>,
    Omit<AriaCheckboxGroupProps, GroupOwn> {
  className?: string;
  children?: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

export interface ChoiceGroupSingleProps extends ChoiceGroupBaseProps {
  /** One answer: the items are radios. @default 'single' */
  selectionMode?: 'single';
  /** The picked item's value, or `null` for none. */
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (value: string) => void;
  /** Returns the error for a value, or nothing when it is valid. */
  validate?: AriaRadioGroupProps['validate'];
  /**
   * How the items run, for assistive technology. The arrow keys move through
   * them either way. Set `horizontal` for a single row.
   * @default 'vertical'
   */
  orientation?: AriaRadioGroupProps['orientation'];
}

export interface ChoiceGroupMultipleProps extends ChoiceGroupBaseProps {
  /** Any number of answers: the items are checkboxes. */
  selectionMode: 'multiple';
  /** The values of the picked items. */
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
  /** Returns the error for a value, or nothing when it is valid. */
  validate?: AriaCheckboxGroupProps['validate'];
}

export type ChoiceGroupProps = ChoiceGroupSingleProps | ChoiceGroupMultipleProps;

const ModeContext = createContext<ChoiceGroupSelectionMode>('single');

// One grid for the whole field: the items are its cells, so `className`
// sets the columns (`sm:grid-cols-2`), and the label, description and error
// span them all.
const GROUP = 'grid gap-3';

/** The group itself: a React Aria `RadioGroup` or `CheckboxGroup`, by `selectionMode`. */
export function ChoiceGroupRoot(props: Readonly<ChoiceGroupProps>) {
  if (props.selectionMode === 'multiple') {
    const { selectionMode, className, children, ...rest } = props;
    return (
      <ModeContext.Provider value={selectionMode}>
        <AriaCheckboxGroup
          {...rest}
          data-selection-mode={selectionMode}
          className={cn(GROUP, className)}
        >
          {children}
        </AriaCheckboxGroup>
      </ModeContext.Provider>
    );
  }
  const { selectionMode = 'single', className, children, ...rest } = props;
  return (
    <ModeContext.Provider value={selectionMode}>
      <AriaRadioGroup
        {...rest}
        data-selection-mode={selectionMode}
        className={cn(GROUP, className)}
      >
        {children}
      </AriaRadioGroup>
    </ModeContext.Provider>
  );
}

export type ChoiceGroupLabelProps = LabelProps;

/** The question the group asks. Names the group. */
export function ChoiceGroupLabel({ className, ...props }: ChoiceGroupLabelProps) {
  // The grid's gap is the space below, so the label's own gap goes.
  return <Label {...props} className={cn('col-span-full [--label-gap:0px]', className)} />;
}

export interface ChoiceGroupTextProps {
  children?: ReactNode;
  className?: string;
}

/** Help text under the label. Describes the group. */
export function ChoiceGroupDescription({ children, className }: ChoiceGroupTextProps) {
  return (
    <Text
      slot="description"
      className={cn('col-span-full text-sm text-(--text-muted) not-first:-mt-2', className)}
    >
      {children}
    </Text>
  );
}

export type ChoiceGroupErrorMessageProps = Omit<FieldErrorProps, 'className' | 'style'> & {
  className?: string;
};

/**
 * The error, shown while the group is invalid. Without children it shows the
 * message from `validate` or the browser.
 */
export function ChoiceGroupErrorMessage({ className, ...props }: ChoiceGroupErrorMessageProps) {
  return (
    <FieldError {...props} className={cn('col-span-full text-sm text-error-text', className)} />
  );
}

interface ItemIds {
  label: string;
  description: string;
  meta: string;
  status: string;
}

const ItemContext = createContext<ItemIds | null>(null);

/**
 * How an item is drawn, as variables its parts read. The words keep the
 * reading colour whatever happens; the frame, the tone under them and the
 * indicator carry the state. A picked item has a frame and an indicator in
 * the accent and a tone of it. A status makes its own colour the accent and
 * frames the item while it is not picked too, so "picked and right", "picked
 * and wrong" and "right, but not picked" are three different looks.
 */
const PLAIN = cn(
  '[--choice-accent:var(--primary)] [--choice-on-accent:var(--text-on-primary)]',
  '[--choice-frame:var(--choice-border-color)] [--choice-tone:var(--choice-selected-bg)]',
  '[--choice-mark:var(--text-muted)] [--choice-status-fg:currentColor]',
  // In a group that is invalid, the frames say so too.
  'not-data-selected:data-invalid:[--choice-frame:var(--color-error)]',
  'not-data-selected:not-data-invalid:data-hovered:border-(--choice-border-color-hover)',
);

const STATUS_VARS: Record<Status, string> = {
  neutral: PLAIN,
  info: '[--choice-accent:var(--color-info)] [--choice-on-accent:var(--color-info-on)] [--choice-frame:var(--color-info)] [--choice-tone:var(--color-info-bg)] [--choice-mark:var(--color-info)] [--choice-status-fg:var(--color-info-text)]',
  success:
    '[--choice-accent:var(--color-success)] [--choice-on-accent:var(--color-success-on)] [--choice-frame:var(--color-success)] [--choice-tone:var(--color-success-bg)] [--choice-mark:var(--color-success)] [--choice-status-fg:var(--color-success-text)]',
  warning:
    '[--choice-accent:var(--color-warning)] [--choice-on-accent:var(--color-warning-on)] [--choice-frame:var(--color-warning)] [--choice-tone:var(--color-warning-bg)] [--choice-mark:var(--color-warning)] [--choice-status-fg:var(--color-warning-text)]',
  error:
    '[--choice-accent:var(--color-error)] [--choice-on-accent:var(--color-error-on)] [--choice-frame:var(--color-error)] [--choice-tone:var(--color-error-bg)] [--choice-mark:var(--color-error)] [--choice-status-fg:var(--color-error-text)]',
};

const ITEM = cn(
  // Three columns: the indicator, the words, what trails them. The parts
  // place themselves; anything else flows into the next free cell.
  'group/choice grid grid-cols-[auto_minmax(0,1fr)_auto] items-start p-4 text-sm',
  // The frame and corner are the --choice-* tokens (tokens/choice.css),
  // shared with RadioGroup's options and ToggleButton's tile.
  'rounded-(--choice-radius) border-(length:--choice-border-width)',
  'border-(--choice-frame) text-(--text)',
  'not-data-selected:data-hovered:bg-card-hover',
  'data-selected:border-(--choice-accent) data-selected:bg-(--choice-tone)',
  'cursor-pointer transition-colors',
  'data-focus-visible:ring-2 data-focus-visible:ring-(--focus-ring) data-focus-visible:ring-offset-2',
  'data-focus-visible:ring-offset-surface',
  'data-disabled:cursor-not-allowed data-disabled:opacity-50',
  'data-readonly:cursor-default',
);

type ItemOwn = 'children' | 'className' | 'style' | 'render' | 'value';

/** What only a checkbox has. The group holds the selection, so none of it is an item's to set. */
type CheckboxOnly = Omit<AriaCheckboxProps, keyof AriaRadioProps>;

export interface ChoiceGroupItemProps
  extends Omit<AriaRadioProps, ItemOwn>,
    Omit<AriaCheckboxProps, ItemOwn | keyof CheckboxOnly> {
  /** What the group's `value` holds when this item is picked. */
  value: string;
  /**
   * A verdict on the item, shown whether it is picked or not: the right
   * answer, the leading option, a slot that is nearly full. Say it in words
   * too, in `ChoiceGroup.ItemStatus`; colour alone tells some readers nothing.
   */
  status?: Status;
  className?: string;
  children?: ReactNode;
}

/**
 * One choice: a radio or a checkbox, by the group's `selectionMode`, drawn as
 * a tile the whole of which is the control.
 */
export function ChoiceGroupItem({
  status = 'neutral',
  className,
  children,
  'aria-labelledby': labelledBy,
  'aria-describedby': describedBy,
  ...rest
}: Readonly<ChoiceGroupItemProps>) {
  const mode = useContext(ModeContext);
  const id = useId();
  const ids = useMemo<ItemIds>(
    () => ({
      label: `${id}-label`,
      description: `${id}-description`,
      meta: `${id}-meta`,
      status: `${id}-status`,
    }),
    [id],
  );

  // Which parts the item holds. They may come from a server component, so
  // they cannot be found among `children`; the page is asked instead, after
  // each render. Until then the item is named by everything in it, as any
  // <label> is.
  const [present, setPresent] = useState('');
  useEffect(() => {
    const found = (Object.keys(ids) as (keyof ItemIds)[])
      .filter((part) => document.getElementById(ids[part]))
      .join(' ');
    setPresent(found);
  });
  const has = (part: keyof ItemIds) => present.split(' ').includes(part);

  const naming = {
    // With a label part, that is the name and the rest describes the item.
    'aria-labelledby': has('label') ? ids.label : labelledBy,
    'aria-describedby':
      [
        describedBy,
        has('label') && has('description') && ids.description,
        has('label') && has('meta') && ids.meta,
        has('label') && has('status') && ids.status,
      ]
        .filter(Boolean)
        .join(' ') || undefined,
  };

  const itemClassName = cn(ITEM, STATUS_VARS[status], className);
  const dataStatus = status === 'neutral' ? undefined : status;

  return (
    <ItemContext.Provider value={ids}>
      {mode === 'multiple' ? (
        <AriaCheckbox {...rest} {...naming} data-status={dataStatus} className={itemClassName}>
          {children}
        </AriaCheckbox>
      ) : (
        <AriaRadio {...rest} {...naming} data-status={dataStatus} className={itemClassName}>
          {children}
        </AriaRadio>
      )}
    </ItemContext.Provider>
  );
}

const useItemId = (part: keyof ItemIds) => useContext(ItemContext)?.[part];

/** The item's name. */
export function ChoiceGroupItemLabel({ children, className }: ChoiceGroupTextProps) {
  return (
    <span id={useItemId('label')} className={cn('col-start-2 font-medium', className)}>
      {children}
    </span>
  );
}

/** A line or two under the name. Read as the item's description. */
export function ChoiceGroupItemDescription({ children, className }: ChoiceGroupTextProps) {
  return (
    <span
      id={useItemId('description')}
      className={cn('col-start-2 mt-1 text-xs text-(--text-muted)', className)}
    >
      {children}
    </span>
  );
}

/**
 * What trails the name on its line: a price, a count, a badge. Read as part
 * of the item's description.
 */
export function ChoiceGroupItemMeta({ children, className }: ChoiceGroupTextProps) {
  return (
    <span
      id={useItemId('meta')}
      className={cn('col-start-3 row-start-1 ms-3 font-semibold', className)}
    >
      {children}
    </span>
  );
}

/**
 * The item's `status` in words: "Correct", "Leading", "2 seats left". Read as
 * part of the item's description. Pass `className="sr-only"` to say it to
 * screen readers only, when an icon or the page already says it to the eye.
 */
export function ChoiceGroupItemStatus({ children, className }: ChoiceGroupTextProps) {
  return (
    <span
      id={useItemId('status')}
      className={cn(
        'col-start-2 mt-1 flex items-center gap-1 text-xs font-semibold text-(--choice-status-fg)',
        className,
      )}
    >
      {children}
    </span>
  );
}
