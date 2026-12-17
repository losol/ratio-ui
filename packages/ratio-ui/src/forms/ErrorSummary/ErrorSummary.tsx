// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import React, { type ReactNode, useId } from 'react';

import { Panel, type PanelProps } from '../../core/Panel';
import { cn } from '../../utils/cn';
import { ErrorSummaryBehaviour } from './ErrorSummary.client';

export interface ErrorSummaryProps
  extends Omit<
    PanelProps,
    | 'status'
    | 'variant'
    | 'collapsible'
    | 'defaultOpen'
    | 'open'
    | 'onToggle'
    | 'dismissible'
    | 'onDismiss'
    | 'dismissLabel'
    | 'labels'
    | 'loading'
    | 'href'
    | 'as'
    | 'testId'
  > {
  /** `ErrorSummary.Title`, an optional `ErrorSummary.Description`, and one `ErrorSummary.Item` per error. */
  children?: ReactNode;
  /**
   * Move focus to the summary when it appears, so screen readers announce it
   * and keyboard users start from it. Turn it off for a summary that is on
   * the page from the start, for example when the page loads with errors.
   * @default true
   */
  autoFocus?: boolean;
}

const isSlot = (child: ReactNode, name: string): child is React.ReactElement =>
  React.isValidElement(child) && (child.type as { displayName?: string })?.displayName === name;

/**
 * ErrorSummary — the list of a form's errors, shown above the form after a
 * failed submit. Each item links to its field. Pair it with `errorMessage`
 * on each field: the summary says what is wrong, the field says it again
 * where the user fixes it.
 *
 * ```tsx
 * <ErrorSummary>
 *   <ErrorSummary.Title>There are 2 problems</ErrorSummary.Title>
 *   <ErrorSummary.Item href="#email">Enter a valid email address</ErrorSummary.Item>
 *   <ErrorSummary.Item href="#name">Enter your name</ErrorSummary.Item>
 * </ErrorSummary>
 * ```
 *
 * It renders nothing without items, so it can stay in the form and show up
 * when the errors do. When it appears, it takes focus. A link focuses its
 * field and scrolls the field's label into view.
 *
 * Server-safe: the summary and its links are plain HTML, and the links work
 * as page anchors before the focus behaviour has loaded.
 */
const ErrorSummaryRoot: React.FC<ErrorSummaryProps> = ({
  children,
  autoFocus = true,
  id: providedId,
  className,
  ...rest
}) => {
  const generatedId = useId();
  const id = providedId ?? `error-summary-${generatedId}`;
  const titleId = `${id}-title`;

  const header: ReactNode[] = [];
  const items: ReactNode[] = [];
  const other: ReactNode[] = [];
  // `toArray` keys each child, so the slots below can hold them in arrays.
  for (const child of React.Children.toArray(children)) {
    if (isSlot(child, 'ErrorSummary.Title')) {
      header.push(
        React.cloneElement(child as React.ReactElement<ErrorSummaryTitleProps>, { id: titleId }),
      );
    } else if (isSlot(child, 'ErrorSummary.Description')) {
      header.push(child);
    } else if (isSlot(child, 'ErrorSummary.Item')) {
      items.push(child);
    } else {
      other.push(child);
    }
  }

  if (items.length === 0) return null;

  const hasTitle = header.some((child) => isSlot(child, 'ErrorSummary.Title'));

  return (
    <>
      <Panel
        {...rest}
        id={id}
        status="error"
        tabIndex={-1}
        aria-labelledby={hasTitle ? titleId : undefined}
        className={cn(
          'focus:outline-2 focus:outline-offset-2 focus:outline-(--focus-ring)',
          className,
        )}
      >
        {header.length > 0 && <Panel.Header>{header}</Panel.Header>}
        <Panel.Body>
          {other}
          <ul className="m-0 flex list-none flex-col gap-1 p-0">{items}</ul>
        </Panel.Body>
      </Panel>
      <ErrorSummaryBehaviour targetId={id} autoFocus={autoFocus} />
    </>
  );
};
ErrorSummaryRoot.displayName = 'ErrorSummary';

export interface ErrorSummaryTitleProps {
  children?: ReactNode;
  /**
   * Heading level. `h2` by default: the summary sits under the page's `h1`.
   * @default 'h2'
   */
  as?: 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  /** Set by `ErrorSummary`, which labels the summary with it. */
  id?: string;
  className?: string;
}

/** The heading — say how many problems there are, for example "There are 2 problems". */
const ErrorSummaryTitle: React.FC<ErrorSummaryTitleProps> = ({ as = 'h2', ...rest }) => (
  <Panel.Title as={as} {...rest} />
);
ErrorSummaryTitle.displayName = 'ErrorSummary.Title';

/** Optional line under the title — what the user should do next. */
const ErrorSummaryDescription: React.FC<{ children?: ReactNode; className?: string }> = (props) => (
  <Panel.Description {...props} />
);
ErrorSummaryDescription.displayName = 'ErrorSummary.Description';

export interface ErrorSummaryItemProps extends React.LiHTMLAttributes<HTMLLIElement> {
  /**
   * Link to the field, as `#` and its `id`. Leave it out for an error that
   * belongs to no single field, such as a failed request.
   */
  href?: string;
  children?: ReactNode;
}

/** One error. Use the same text as the field's `errorMessage`. */
const ErrorSummaryItem: React.FC<ErrorSummaryItemProps> = ({ href, children, ...rest }) => (
  <li {...rest}>
    {href ? (
      <a
        href={href}
        className="font-medium text-inherit underline underline-offset-2 hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus-ring)"
      >
        {children}
      </a>
    ) : (
      children
    )}
  </li>
);
ErrorSummaryItem.displayName = 'ErrorSummary.Item';

export const ErrorSummary = Object.assign(ErrorSummaryRoot, {
  Title: ErrorSummaryTitle,
  Description: ErrorSummaryDescription,
  Item: ErrorSummaryItem,
});
