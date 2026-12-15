// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import type React from 'react';
import type { Status } from '../../tokens/colors';
import { cn } from '../../utils/cn';
import './Timeline.css';

const dotStatusClasses: Record<Status, string> = {
  neutral: 'bg-border-2',
  info: 'bg-info',
  success: 'bg-success',
  warning: 'bg-warning',
  error: 'bg-error',
};

const ringStatusClasses: Record<Status, string> = {
  neutral: 'border-border-2',
  info: 'border-info',
  success: 'border-success',
  warning: 'border-warning',
  error: 'border-error',
};

export type TimelineMarker = 'dot' | 'ring';

export type TimelineItemLayout = 'stacked' | 'inline' | 'activity';

export interface TimelineProps extends Omit<React.ComponentProps<'ol'>, 'children' | 'className'> {
  children: React.ReactNode;
  /**
   * Put every item's timestamp in a column to the left of the rail, aligned
   * on its trailing edge, so a feed reads "10:22 · Ingrid Hansen registered".
   * Pass short timestamps ("10:22"); the column is `--timeline-gutter` wide
   * (3.5rem) and can be widened by setting that property on the root, e.g.
   * `className="[--timeline-gutter:6rem]"` or `style`.
   * @default false
   */
  gutter?: boolean;
  className?: string;
  /** @deprecated Use `data-testid`. Still honoured until the next major. */
  testId?: string;
}

export interface TimelineGroupProps
  extends Omit<React.ComponentProps<'li'>, 'children' | 'className'> {
  children: React.ReactNode;
  /** The group's header: a day ("Today", "Yesterday", "12 Nov"), a phase, a version. */
  label: React.ReactNode;
  className?: string;
  /** @deprecated Use `data-testid`. Still honoured until the next major. */
  testId?: string;
}

export interface TimelineItemProps
  extends Omit<React.ComponentProps<'li'>, 'children' | 'className' | 'title'> {
  children?: React.ReactNode;
  className?: string;
  /** Timestamp — callers format it. Optional: group headers often need none. */
  timestamp?: React.ReactNode;
  /** Main line describing the event. */
  title: React.ReactNode;
  /** Optional "who did it" — rendered inline next to the timestamp. */
  actor?: React.ReactNode;
  /** Marker color — defaults to neutral. */
  status?: Status;
  /**
   * Header order.
   * - `'stacked'` (default) — timestamp · actor above the title. Audit-log voice.
   * - `'inline'` — title first, timestamp and actor trailing as muted meta.
   *   Release-notes voice; the wider gap replaces the `·`.
   * - `'activity'` — the title is the sentence, in normal weight: who did
   *   what to which target, with the actor in bold and the target a link
   *   inside `title`. Timestamp trails, or sits in the gutter. Children are
   *   the detail line. Activity-feed voice.
   */
  layout?: TimelineItemLayout;
  /**
   * Marker shape. `'dot'` (default) is filled; `'ring'` is hollow — for items
   * that mark a point rather than report an outcome. Ignored when `icon` is set.
   */
  marker?: TimelineMarker;
  /**
   * Optional custom dot content. Replaces the marker entirely. Useful for
   * small icons (e.g. Lucide) sized at h-3 w-3.
   */
  icon?: React.ReactNode;
  /** @deprecated Use `data-testid`. Still honoured until the next major. */
  testId?: string;
}

const Root: React.FC<TimelineProps> = ({
  children,
  gutter = false,
  className,
  testId,
  ...rest
}) => (
  <ol
    {...rest}
    className={cn(
      'relative m-0 list-none p-0',
      // The gutter column: a utility, so it overrides `p-0` above (a rule in
      // Timeline.css would lose to it). The caller's `pl-*` still wins.
      gutter && 'ratio-timeline--gutter pl-(--timeline-gutter,3.5rem)',
      className,
    )}
    data-gutter={gutter || undefined}
    {...(testId === undefined ? {} : { 'data-testid': testId })}
  >
    {children}
  </ol>
);

/**
 * A run of items under one header — the day in an activity feed ("Today",
 * "Yesterday"), a phase, a release. Each group draws its own rail; the gap
 * between groups is the header's.
 */
const Group: React.FC<TimelineGroupProps> = ({ children, label, className, testId, ...rest }) => (
  <li
    {...rest}
    className={cn('mt-6 list-none first:mt-0', className)}
    {...(testId === undefined ? {} : { 'data-testid': testId })}
  >
    <div className="mb-3 ml-0.5 pl-6 text-xs font-medium uppercase tracking-wider text-(--text-muted)">
      {label}
    </div>
    <ol className="relative m-0 list-none p-0">{children}</ol>
  </li>
);

const Item: React.FC<TimelineItemProps> = ({
  children,
  className,
  timestamp,
  title,
  actor,
  status = 'neutral',
  layout = 'stacked',
  marker = 'dot',
  icon,
  testId,
  ...rest
}) => {
  const isInline = layout === 'inline' || layout === 'activity';
  const hasMeta = timestamp != null || actor != null;
  const titleClass =
    layout === 'activity' ? 'text-sm text-(--text)' : 'text-sm font-medium text-(--text)';

  return (
    <li
      {...rest}
      className={cn(
        'relative border-l-2 border-border-1 pb-6 pl-6 last:border-transparent last:pb-0',
        className,
      )}
      {...(testId === undefined ? {} : { 'data-testid': testId })}
    >
      <span
        className={cn(
          'absolute left-0 top-1 flex h-3 w-3 -translate-x-1/2 items-center justify-center rounded-pill ring-4 ring-surface',
          !icon &&
            (marker === 'ring'
              ? cn('border-2 bg-surface', ringStatusClasses[status])
              : dotStatusClasses[status]),
        )}
        aria-hidden="true"
      >
        {icon}
      </span>
      {isInline ? (
        <div className="flex flex-wrap items-baseline gap-x-3">
          {/* Block wrapper, like the stacked layout — titles may be headings. */}
          <div className={titleClass}>{title}</div>
          {timestamp != null && (
            <time className="ratio-timeline__time text-xs text-(--text-muted)">{timestamp}</time>
          )}
          {actor != null && <span className="text-xs text-(--text-muted)">{actor}</span>}
        </div>
      ) : (
        <>
          {hasMeta && (
            <div className="flex flex-wrap items-baseline gap-x-2 text-xs text-(--text-muted)">
              {timestamp != null && <time className="ratio-timeline__time">{timestamp}</time>}
              {actor != null && (
                <span>
                  {timestamp != null && <span className="ratio-timeline__sep">· </span>}
                  {actor}
                </span>
              )}
            </div>
          )}
          <div className={cn(titleClass, hasMeta && 'mt-0.5')}>{title}</div>
        </>
      )}
      {children && <div className="mt-2 text-sm text-(--text-muted)">{children}</div>}
    </li>
  );
};

/**
 * Vertical timeline for chronological event lists (audit logs, order history,
 * registration activity, business events).
 *
 * @beta This component is experimental. The prop shape and visual design may
 * change before release.
 *
 * @example
 * <Timeline>
 *   <Timeline.Item timestamp="2026-04-19 10:22" title="Order created" status="success" />
 *   <Timeline.Item timestamp="2026-04-19 10:25" title="Payment method updated" actor="Ada">
 *     <pre>{JSON.stringify(metadata, null, 2)}</pre>
 *   </Timeline.Item>
 * </Timeline>
 *
 * @example
 * // Activity feed — days as groups, the time in a gutter, the line a sentence.
 * <Timeline gutter>
 *   <Timeline.Group label="Today">
 *     <Timeline.Item
 *       layout="activity"
 *       timestamp="10:22"
 *       status="success"
 *       title={<><strong>Ingrid Hansen</strong> registered for <Link href="/e/12">Autumn seminar</Link></>}
 *     >
 *       Seat 24 of 60
 *     </Timeline.Item>
 *   </Timeline.Group>
 * </Timeline>
 *
 * @example
 * // Release-notes voice — version leads, hollow marker, cards as children.
 * <Timeline>
 *   <Timeline.Item
 *     layout="inline"
 *     marker="ring"
 *     title={<span className="font-mono">v2.4.0</span>}
 *     timestamp="27 Jul 2026"
 *     actor="3 changes"
 *   >
 *     <Card accent="warning">…</Card>
 *   </Timeline.Item>
 * </Timeline>
 */
export const Timeline = Object.assign(Root, {
  Item,
  Group,
});
