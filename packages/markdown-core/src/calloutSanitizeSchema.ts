/**
 * Sanitize schema extension for callout elements.
 *
 * Merge this with rehype-sanitize's `defaultSchema` to allow `callout`
 * elements through sanitization.
 *
 * The type is allowed under both names it can have in the tree:
 * `data-callout-type`, the key `remarkCallout` writes, and `dataCalloutType`,
 * the hast property it becomes when `rehype-raw` re-parses the tree (or a
 * callout is written as raw HTML). Allowing only the first dropped the type
 * with `rehype-raw`, and every callout rendered as NOTE.
 */
export const calloutSanitizeSchema = {
  tagNames: ['callout'],
  attributes: {
    callout: ['data-callout-type', 'dataCalloutType'],
  },
};
