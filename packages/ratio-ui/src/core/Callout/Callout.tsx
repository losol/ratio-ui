// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import React, { type ReactNode } from 'react';
import { AlertTriangle, Info, Lightbulb, MessageSquareWarning, OctagonAlert } from '../../icons';
import type { SpacingProps } from '../../tokens/spacing';
import { cn } from '../../utils/cn';
import {
  Panel,
  type PanelProps,
  type PanelSize,
  type PanelStatus,
  type PanelTitleProps,
} from '../Panel';

/** What a callout is for. The five are GitHub's alert types. */
export type CalloutType = 'note' | 'tip' | 'important' | 'warning' | 'caution';

/** The titles a callout shows by itself. Each falls back to English. */
export interface CalloutLabels {
  /** @default 'Note' */
  note?: string;
  /** @default 'Tip' */
  tip?: string;
  /** @default 'Important' */
  important?: string;
  /** @default 'Warning' */
  warning?: string;
  /** @default 'Caution' */
  caution?: string;
}

/**
 * Other HTML attributes (`id`, `data-*`, `aria-*`, event handlers) reach the
 * root `<section>`. `title` and `role` are left out: the title is a
 * `Callout.Title`, and a callout is never a live region.
 */
type CalloutHTMLAttributes = Omit<
  React.HTMLAttributes<HTMLElement>,
  keyof SpacingProps | 'children' | 'className' | 'role' | 'title' | 'onToggle'
>;

export interface CalloutProps extends SpacingProps, CalloutHTMLAttributes {
  /**
   * What the callout is for. It picks the colour, the icon and the title.
   * @default 'note'
   */
  type?: CalloutType;
  /** Another icon than the type's. Decoration: the title says what it is. */
  icon?: ReactNode;
  /**
   * The titles of the types, for translation. Each falls back to English.
   * A `Callout.Title` replaces it.
   */
  labels?: CalloutLabels;
  /** Padding and title step. @default 'md' */
  size?: PanelSize;
  className?: string;
  /** The text, and optionally a `Callout.Title`. */
  children?: ReactNode;
  /** The root element. */
  ref?: PanelProps['ref'];
}

export interface CalloutTitleProps {
  children?: ReactNode;
  /** The heading level. A `span` by default: a callout is an aside. */
  as?: PanelTitleProps['as'];
  className?: string;
}

const TYPES: Record<
  CalloutType,
  { status: PanelStatus; icon: ReactNode; label: string; className?: string }
> = {
  note: { status: 'info', icon: <Info />, label: 'Note' },
  tip: { status: 'success', icon: <Lightbulb />, label: 'Tip' },
  // No status fits "important", so it takes the primary colour and stands
  // apart from a note.
  important: {
    status: 'neutral',
    icon: <MessageSquareWarning />,
    label: 'Important',
    className: '[--panel-solid:var(--primary)] [--panel-text:var(--primary)]',
  },
  warning: { status: 'warning', icon: <AlertTriangle />, label: 'Warning' },
  caution: { status: 'error', icon: <OctagonAlert />, label: 'Caution' },
};

const isTitle = (child: ReactNode): child is React.ReactElement<CalloutTitleProps> =>
  React.isValidElement(child) &&
  (child.type as { displayName?: string })?.displayName === 'Callout.Title';

/** A title of your own, in place of the type's label. */
const CalloutTitle: React.FC<CalloutTitleProps> = ({ children, as, className }) => (
  // The base h2 and h3 styles set the display face; a callout's title stays in the body face.
  <Panel.Title as={as} className={cn('font-body text-(--panel-text)', className)}>
    {children}
  </Panel.Title>
);
CalloutTitle.displayName = 'Callout.Title';

function CalloutRoot({
  type = 'note',
  icon,
  labels,
  size,
  className,
  children,
  ...rest
}: Readonly<CalloutProps>) {
  const preset = TYPES[type];
  const parts = React.Children.toArray(children);
  const title = parts.find(isTitle) ?? (
    <CalloutTitle>{labels?.[type] ?? preset.label}</CalloutTitle>
  );
  const body = parts.filter((part) => !isTitle(part));
  return (
    <Panel
      {...rest}
      status={preset.status}
      accent="flush"
      surface="transparent"
      size={size}
      // Part of the text, not a live update.
      role={null}
      className={cn(preset.className, className)}
    >
      <Panel.Header icon={icon ?? preset.icon} className="pb-1.5">
        {title}
      </Panel.Header>
      <Panel.Body className="[&>:first-child]:mt-0 [&>:last-child]:mb-0 [&>:last-child]:pb-0">
        {body}
      </Panel.Body>
    </Panel>
  );
}
CalloutRoot.displayName = 'Callout';

/**
 * Callout — a few lines set apart from the text around them, with a coloured
 * edge and a label: an explanation, a tip, something to remember, a warning
 * before a step that cannot be undone.
 *
 * It is `Panel` with the choices made: a flush edge on a transparent
 * surface, the type's icon, and a title in the type's colour. The colour
 * and the icon never carry the meaning alone; the title says it.
 *
 * The title is the type's label ("Tip"), from `labels`. Put a
 * `Callout.Title` among the children for one of your own ("Remember",
 * "In short"), as a heading if it belongs in the page outline. For
 * anything else a panel can do (a footer with actions, a disclosure, a
 * filled surface) use `Panel` itself.
 *
 * A callout is part of the text, not news: it has no live-region role and
 * is not announced when it appears. For a message that answers something
 * the reader just did, use `Panel` with a `status`.
 *
 * @beta API may change in a minor release.
 *
 * @example
 * ```tsx
 * <Callout type="tip">Arrow keys move between the answers.</Callout>
 * <Callout type="note">
 *   <Callout.Title as="h3">Remember</Callout.Title>
 *   A mean is pulled by its extremes.
 * </Callout>
 * ```
 */
export const Callout = Object.assign(CalloutRoot, { Title: CalloutTitle });
