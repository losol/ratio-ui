import type React from 'react';
import { Panel, type PanelStatus } from '@eventuras/ratio-ui/core/Panel';
import {
  AlertTriangle,
  Info,
  Lightbulb,
  MessageSquareWarning,
  OctagonAlert,
} from '@eventuras/ratio-ui/icons';

/** Titles of the five GitHub alert types. Each falls back to English. */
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

type CalloutKey = keyof CalloutLabels;

const CALLOUTS: Record<
  CalloutKey,
  { status: PanelStatus; Icon: React.ComponentType; label: string; className?: string }
> = {
  note: { status: 'info', Icon: Info, label: 'Note' },
  tip: { status: 'success', Icon: Lightbulb, label: 'Tip' },
  // No status token fits "important", so it takes the primary colour to
  // stand apart from NOTE.
  important: {
    status: 'neutral',
    Icon: MessageSquareWarning,
    label: 'Important',
    className: '[--panel-solid:var(--primary)] [--panel-text:var(--primary)]',
  },
  warning: { status: 'warning', Icon: AlertTriangle, label: 'Warning' },
  caution: { status: 'error', Icon: OctagonAlert, label: 'Caution' },
};

const toKey = (type: string | undefined): CalloutKey => {
  const key = type?.toLowerCase();
  return key && key in CALLOUTS ? (key as CalloutKey) : 'note';
};

type CalloutProps = {
  children?: React.ReactNode;
  'data-callout-type'?: string;
};

/** The title of a callout of `type`: from `labels`, else English. */
const calloutTitle = (type: string | undefined, labels: CalloutLabels): string => {
  const key = toKey(type);
  return labels[key] ?? CALLOUTS[key].label;
};

const CalloutPanel = ({
  type,
  title,
  children,
}: {
  type: string | undefined;
  title: string;
  children?: React.ReactNode;
}) => {
  const { status, Icon, className } = CALLOUTS[toKey(type)];
  return (
    // Static content, not a live update: no status/alert role.
    <Panel
      status={status}
      accent="flush"
      surface="transparent"
      role={null}
      marginBottom="md"
      className={className}
    >
      <Panel.Header icon={<Icon />} className="pb-1.5">
        <Panel.Title className="text-(--panel-text)">{title}</Panel.Title>
      </Panel.Header>
      <Panel.Body className="[&>:first-child]:mt-0 [&>:last-child]:mb-0 [&>:last-child]:pb-0">
        {children}
      </Panel.Body>
    </Panel>
  );
};

type CalloutComponent = (props: CalloutProps) => React.JSX.Element;

/**
 * One callout component per label set, made the first time the set is seen.
 * The key is the five titles, not the object, so equal labels give the same
 * component even when the caller builds a new object on every render.
 *
 * Bounded, as the labels may come from content: past the limit the oldest set
 * is dropped, and the next call with it makes a new component.
 */
const calloutsByLabels = new Map<string, CalloutComponent>();
const MAX_LABEL_SETS = 50;

const calloutFor = (labels: CalloutLabels): CalloutComponent => {
  const titles: Required<CalloutLabels> = {
    note: calloutTitle('note', labels),
    tip: calloutTitle('tip', labels),
    important: calloutTitle('important', labels),
    warning: calloutTitle('warning', labels),
    caution: calloutTitle('caution', labels),
  };
  const key = JSON.stringify(Object.values(titles));
  let callout = calloutsByLabels.get(key);
  if (!callout) {
    callout = ({ children, 'data-callout-type': type }: CalloutProps) => (
      <CalloutPanel type={type} title={titles[toKey(type)]}>
        {children}
      </CalloutPanel>
    );
    if (calloutsByLabels.size >= MAX_LABEL_SETS) {
      const oldest = calloutsByLabels.keys().next().value;
      if (oldest !== undefined) calloutsByLabels.delete(oldest);
    }
    calloutsByLabels.set(key, callout);
  }
  return callout;
};

/**
 * Component overrides for the `callout` elements `remarkCallout` produces
 * from GitHub alerts (`> [!NOTE]`, `> [!TIP]`, `> [!IMPORTANT]`,
 * `> [!WARNING]`, `> [!CAUTION]`), rendered as a ratio-ui `Panel` with the
 * type's icon and title. `MarkdownContent` renders callouts by default; call
 * this to render them with another markdown setup.
 *
 * Equal labels give the same `callout` component, also from a new object, so
 * calling it during render does not remount the callouts. Other labels give
 * another component, which remounts what the callouts hold.
 */
export const createCalloutComponents = (labels: CalloutLabels = {}) => ({
  callout: calloutFor(labels),
});

/** The callout overrides with English titles. */
export const calloutComponents = createCalloutComponents();

/**
 * Writes each callout's title onto its element as `data-callout-title`, so
 * `TitledCallout` can render every label set as one component. Runs after
 * the caller's rehype plugins (raw HTML included) and before sanitization,
 * which must allow the attribute (`calloutTitleSanitizeSchema`).
 */
export const rehypeCalloutTitles = (labels: CalloutLabels = {}) => {
  const visit = (node: HastNode) => {
    if (node.type === 'element' && node.tagName === 'callout') {
      const properties = node.properties ?? {};
      // The key `remarkCallout` sets and sanitization lets through, so the
      // title matches the type `TitledCallout` receives.
      const type = properties['data-callout-type'];
      properties['data-callout-title'] = calloutTitle(
        typeof type === 'string' ? type : undefined,
        labels,
      );
      node.properties = properties;
    }
    for (const child of node.children ?? []) visit(child);
  };
  return visit;
};

/** The part of a hast node `rehypeCalloutTitles` reads. */
type HastNode = {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
};

/** Lets `data-callout-title` through sanitization. */
export const calloutTitleSanitizeSchema = {
  attributes: { callout: ['data-callout-title'] },
};

/**
 * The callout override `MarkdownContent` uses: one component for every label
 * set, reading its title from the element (`rehypeCalloutTitles`), so new
 * labels re-render the callouts rather than remounting them. It holds no
 * context, so it renders in a React Server Component.
 */
export const TitledCallout = ({
  children,
  'data-callout-type': type,
  'data-callout-title': title,
}: CalloutProps & { 'data-callout-title'?: string }) => (
  <CalloutPanel type={type} title={title ?? calloutTitle(type, {})}>
    {children}
  </CalloutPanel>
);
