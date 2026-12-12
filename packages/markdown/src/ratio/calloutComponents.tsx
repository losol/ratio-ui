import type React from 'react';
import { Callout, type CalloutLabels, type CalloutType } from '@eventuras/ratio-ui/core/Callout';

export type { CalloutLabels };

/** English titles, for the cache key: `Callout` falls back to the same words. */
const LABEL_DEFAULTS: Required<CalloutLabels> = {
  note: 'Note',
  tip: 'Tip',
  important: 'Important',
  warning: 'Warning',
  caution: 'Caution',
};

const toKey = (type: string | undefined): CalloutType => {
  const key = type?.toLowerCase();
  return key && Object.hasOwn(LABEL_DEFAULTS, key) ? (key as CalloutType) : 'note';
};

type CalloutProps = {
  children?: React.ReactNode;
  'data-callout-type'?: string;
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
    note: labels.note ?? LABEL_DEFAULTS.note,
    tip: labels.tip ?? LABEL_DEFAULTS.tip,
    important: labels.important ?? LABEL_DEFAULTS.important,
    warning: labels.warning ?? LABEL_DEFAULTS.warning,
    caution: labels.caution ?? LABEL_DEFAULTS.caution,
  };
  const key = JSON.stringify(Object.values(titles));
  let callout = calloutsByLabels.get(key);
  if (!callout) {
    callout = ({ children, 'data-callout-type': type }: CalloutProps) => (
      <Callout type={toKey(type)} labels={titles} marginBottom="md">
        {children}
      </Callout>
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
 * `> [!WARNING]`, `> [!CAUTION]`), rendered as a ratio-ui `Callout` with the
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
