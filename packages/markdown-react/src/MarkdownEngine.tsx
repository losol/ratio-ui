import { createContext, useContext } from 'react';
import type React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';
import type { Components, Options } from 'react-markdown';
import {
  normalizeMarkdown,
  mergeAttributes,
  type SanitizeSchemaExtension,
} from '@eventuras/markdown-core';
import type { MarkdownCodeBlockProps, MarkdownRenderers } from './renderers';

/**
 * Component overrides for the renderer: typed overrides for standard HTML
 * elements, plus custom element names emitted by remark plugins (e.g.
 * `callout`).
 *
 * This is structurally react-markdown's `Components` type, aliased here so
 * consumers import it from this package rather than reaching into
 * react-markdown directly — and so the name stays stable if the renderer
 * underneath ever changes.
 */
export type MarkdownComponents = Partial<Components> &
  // biome-ignore lint/suspicious/noExplicitAny: public type; a component map takes components with any props, as react-markdown's own `Components` does
  Record<string, React.ComponentType<any>>;

/**
 * Plugin list accepted by `remarkPlugins` and `rehypePlugins` — structurally
 * unified's `PluggableList`, derived from react-markdown's own `Options` so it
 * cannot drift from what the renderer accepts. Aliased here for the same
 * reason as `MarkdownComponents`: consumers import it from this package rather
 * than reaching into react-markdown or unified directly.
 */
export type MarkdownPluginList = NonNullable<Options['remarkPlugins']>;

/**
 * The options shared by every design-system binding of the engine —
 * `MarkdownContent`'s public props are exactly this type.
 */
export type MarkdownRenderOptions = {
  markdown?: string | null;
  heading?: string;
  /** Keep invisible/control characters instead of stripping them. Default: false */
  keepInvisibleCharacters?: boolean;
  /** Allow external/absolute URLs in links and images. Default: false (only relative URLs allowed) */
  allowExternalLinks?: boolean;
  /** Strip HTML tags from input before processing. Useful for legacy content with HTML-wrapped markdown. Default: false */
  stripHtmlTags?: boolean;
  /** Custom component overrides applied on top of defaults.
   *  Accepts standard HTML tag overrides and custom element names from remark plugins.
   *  Define them once, outside render (or memoize them): a component created
   *  during render is a new type each time, and React remounts what it renders. */
  customComponents?: MarkdownComponents;
  /** Additional remark plugins to run (after remark-gfm) */
  remarkPlugins?: MarkdownPluginList;
  /**
   * Additional rehype plugins. They run *before* sanitization — which always
   * runs last and cannot be replaced — so markup a plugin introduces is still
   * filtered by the sanitize schema (extend it via `sanitizeSchemaExtension`
   * if a plugin needs tags the default schema drops).
   *
   * This is the seam for raw HTML. `rehype-raw` is not a dependency of this
   * package — it is ~50 kB gzipped, more than half the parser's total weight,
   * for a feature most content doesn't use — so install it yourself and pass
   * it in:
   *
   * ```tsx
   * import rehypeRaw from 'rehype-raw';
   * <MarkdownContent markdown={md} rehypePlugins={[rehypeRaw]} />
   * ```
   */
  rehypePlugins?: MarkdownPluginList;
  /** Extend the sanitize schema to allow custom elements/attributes from plugins */
  sanitizeSchemaExtension?: SanitizeSchemaExtension;
  /**
   * Component that renders fenced code blocks instead of the renderer set's
   * (un-highlighted) default. This is the opt-in seam for syntax highlighting
   * — pass `@eventuras/ratio-ui-shiki`'s CodeBlock and fences highlight, with
   * everything else unchanged:
   *
   * ```tsx
   * import { CodeBlock as ShikiCodeBlock } from '@eventuras/ratio-ui-shiki/CodeBlock';
   * <MarkdownContent markdown={md} codeBlock={ShikiCodeBlock} />
   * ```
   *
   * Inline code is unaffected (stays the `inlineCode` renderer).
   */
  codeBlock?: React.ComponentType<MarkdownCodeBlockProps>;
};

export type MarkdownEngineProps = MarkdownRenderOptions & {
  /** Design-system mapping for the rendered elements. */
  renderers: MarkdownRenderers;
};

// Helper to check if a URL points to an external origin
const isExternalUrl = (url: string | undefined): boolean => {
  if (!url) return false;
  try {
    const parsed = new URL(url, 'https://dummy.local');
    return parsed.host !== 'dummy.local';
  } catch {
    return false;
  }
};

const DefaultImage: NonNullable<MarkdownRenderers['image']> = ({ src, alt, ...props }) => (
  <img
    src={src}
    alt={alt}
    {...props}
    loading="lazy"
    decoding="async"
    referrerPolicy="no-referrer"
  />
);

const DefaultStrong: NonNullable<MarkdownRenderers['strong']> = (props) => <strong {...props} />;

const DefaultEm: NonNullable<MarkdownRenderers['em']> = (props) => <em {...props} />;

const DefaultTable: NonNullable<MarkdownRenderers['table']> = (props) => <table {...props} />;
const DefaultTableHead: NonNullable<MarkdownRenderers['tableHead']> = (props) => (
  <thead {...props} />
);
const DefaultTableBody: NonNullable<MarkdownRenderers['tableBody']> = (props) => (
  <tbody {...props} />
);
const DefaultTableRow: NonNullable<MarkdownRenderers['tableRow']> = (props) => <tr {...props} />;
const DefaultTableHeadCell: NonNullable<MarkdownRenderers['tableHeadCell']> = (props) => (
  <th {...props} />
);
const DefaultTableCell: NonNullable<MarkdownRenderers['tableCell']> = (props) => (
  <td {...props} />
);

type ResolvedRenderers = Required<MarkdownRenderers>;

/**
 * What the element overrides read when they render: the renderer set, with
 * defaults filled in, and the engine props they depend on.
 *
 * The overrides are defined once, below, and take their settings from here
 * rather than closing over the engine's props. A component created during
 * render is a new component type on every render, and React remounts all it
 * renders — every paragraph, link and code block, with whatever state they
 * held: a highlighted fence, a drawn diagram, a running widget. Through
 * context, new settings re-render the elements instead.
 */
type EngineSettings = {
  slots: ResolvedRenderers;
  allowExternalLinks: boolean;
  fence: React.ComponentType<MarkdownCodeBlockProps>;
};

const EngineContext = createContext<EngineSettings | null>(null);

const useEngine = (): EngineSettings => {
  const settings = useContext(EngineContext);
  if (!settings) throw new Error('A markdown element rendered outside MarkdownEngine.');
  return settings;
};

/** The component react-markdown takes for an element, without tag-name aliases. */
type Override<Tag extends keyof Components> = Exclude<Components[Tag], string | undefined>;

// Translate react-markdown's element overrides into renderer-slot calls.
// Slots never see hast `node`s, and HTML's deprecated `color` attribute is
// dropped where react-markdown's types carry it (it collides with
// design-system color props).

const MarkdownLink: Override<'a'> = ({ node, href, children, ...props }) => {
  const { slots, allowExternalLinks } = useEngine();
  // Block external links if not allowed (rehype-sanitize already handles dangerous protocols)
  if (!allowExternalLinks && isExternalUrl(href)) {
    return <span>{children}</span>;
  }
  return (
    <slots.link href={href || ''} {...props}>
      {children}
    </slots.link>
  );
};

const MarkdownImage: Override<'img'> = ({ node, src, alt, ...props }) => {
  const { slots, allowExternalLinks } = useEngine();
  // Block external images if not allowed (rehype-sanitize already handles dangerous protocols)
  if (!allowExternalLinks && isExternalUrl(src)) {
    return null;
  }
  return <slots.image src={src} alt={alt} {...props} />;
};

const MarkdownParagraph: Override<'p'> = ({ node, color, children, ...props }) => {
  const { slots } = useEngine();
  return <slots.paragraph {...props}>{children}</slots.paragraph>;
};

const headingOverride = (level: 1 | 2 | 3 | 4 | 5 | 6): Override<'h1'> => {
  // biome-ignore lint/correctness/noComponentHookFactories: `headingOverride` runs once per level at module scope (see `components` below), not during a render
  const MarkdownHeading: Override<'h1'> = ({ node, children, ...props }) => {
    const { slots } = useEngine();
    return (
      <slots.heading level={level} {...props}>
        {children}
      </slots.heading>
    );
  };
  return MarkdownHeading;
};

const MarkdownUnorderedList: Override<'ul'> = ({ node, ...props }) => {
  const { slots } = useEngine();
  return <slots.list ordered={false} {...props} />;
};

const MarkdownOrderedList: Override<'ol'> = ({ node, ...props }) => {
  const { slots } = useEngine();
  return <slots.list ordered={true} {...props} />;
};

const MarkdownListItem: Override<'li'> = ({ node, ...props }) => {
  const { slots } = useEngine();
  return <slots.listItem {...props} />;
};

const MarkdownBlockquote: Override<'blockquote'> = ({ children, className, cite }) => {
  const { slots } = useEngine();
  return (
    <slots.blockquote className={className} cite={cite}>
      {children}
    </slots.blockquote>
  );
};

const MarkdownCode: Override<'code'> = ({ node, className, children, ...props }) => {
  const { slots } = useEngine();
  // Inline code (no `language-` class) goes to the inlineCode renderer.
  // Fenced blocks (`language-*`) are rendered by the `pre` override below
  // — here the element is passed through so `pre` can read its language
  // class and text.
  const isBlock = className?.startsWith('language-');
  if (isBlock) {
    return (
      <code className={className} {...props}>
        {children}
      </code>
    );
  }
  return <slots.inlineCode className={className}>{children}</slots.inlineCode>;
};

const MarkdownPre: Override<'pre'> = ({ children }) => {
  const { fence: FenceBlock } = useEngine();
  // react-markdown wraps a fence as `<pre><code class="language-…">…</code></pre>`.
  // Pull the text + language out of that single <code> child and hand the
  // codeBlock renderer a plain `{ code, language }` call instead of a
  // bare, hardcoded-grey <pre>.
  const codeEl = Array.isArray(children) ? children[0] : children;
  const codeProps =
    codeEl && typeof codeEl === 'object' && 'props' in codeEl
      ? (codeEl as React.ReactElement<{ className?: string; children?: React.ReactNode }>)
          .props
      : undefined;
  const raw = codeProps?.children;
  const text =
    typeof raw === 'string' ? raw : Array.isArray(raw) ? raw.join('') : String(raw ?? '');
  // `\S+` (not `\w+`) so info strings with dashes/symbols survive, e.g.
  // `objective-c`, `c++`. The class holds a single token, so there is no
  // trailing metadata to guard against.
  const language = /language-(\S+)/.exec(codeProps?.className ?? '')?.[1];
  return (
    <FenceBlock
      code={text.replace(/\r?\n$/, '')}
      language={language ?? 'Text'}
      showLineNumbers={false}
      showDownload={false}
      showCollapse={false}
    />
  );
};

const MarkdownDivider: Override<'hr'> = ({ className }) => {
  const { slots } = useEngine();
  return <slots.divider className={className} />;
};

const MarkdownStrong: Override<'strong'> = ({ node, ...props }) => {
  const { slots } = useEngine();
  return <slots.strong {...props} />;
};

const MarkdownEm: Override<'em'> = ({ node, ...props }) => {
  const { slots } = useEngine();
  return <slots.em {...props} />;
};

// GFM tables. Cells carry their column alignment as `style.textAlign`.
const MarkdownTable: Override<'table'> = ({ node, ...props }) => {
  const { slots } = useEngine();
  return <slots.table {...props} />;
};

const MarkdownTableHead: Override<'thead'> = ({ node, ...props }) => {
  const { slots } = useEngine();
  return <slots.tableHead {...props} />;
};

const MarkdownTableBody: Override<'tbody'> = ({ node, ...props }) => {
  const { slots } = useEngine();
  return <slots.tableBody {...props} />;
};

const MarkdownTableRow: Override<'tr'> = ({ node, ...props }) => {
  const { slots } = useEngine();
  return <slots.tableRow {...props} />;
};

const MarkdownTableHeadCell: Override<'th'> = ({ node, ...props }) => {
  const { slots } = useEngine();
  return <slots.tableHeadCell {...props} />;
};

const MarkdownTableCell: Override<'td'> = ({ node, ...props }) => {
  const { slots } = useEngine();
  return <slots.tableCell {...props} />;
};

const components: Components = {
  a: MarkdownLink,
  img: MarkdownImage,
  p: MarkdownParagraph,
  h1: headingOverride(1),
  h2: headingOverride(2),
  h3: headingOverride(3),
  h4: headingOverride(4),
  h5: headingOverride(5),
  h6: headingOverride(6),
  ul: MarkdownUnorderedList,
  ol: MarkdownOrderedList,
  li: MarkdownListItem,
  blockquote: MarkdownBlockquote,
  code: MarkdownCode,
  pre: MarkdownPre,
  hr: MarkdownDivider,
  strong: MarkdownStrong,
  em: MarkdownEm,
  table: MarkdownTable,
  thead: MarkdownTableHead,
  tbody: MarkdownTableBody,
  tr: MarkdownTableRow,
  th: MarkdownTableHeadCell,
  td: MarkdownTableCell,
};

/**
 * The design-system-agnostic markdown renderer: parsing, GFM, sanitization,
 * URL policy, and fence extraction — with every visible element delegated to
 * a `MarkdownRenderers` set. Nothing in this package may import a design
 * system; binding packages like `@eventuras/markdown` supply the renderers.
 */
export const MarkdownEngine = ({
  markdown,
  heading,
  keepInvisibleCharacters = false,
  allowExternalLinks = false,
  stripHtmlTags = false,
  customComponents,
  remarkPlugins: extraRemarkPlugins,
  rehypePlugins: extraRehypePlugins,
  sanitizeSchemaExtension,
  codeBlock,
  renderers,
}: MarkdownEngineProps) => {
  if (!markdown) return null;

  const slots: ResolvedRenderers = {
    ...renderers,
    image: renderers.image ?? DefaultImage,
    strong: renderers.strong ?? DefaultStrong,
    em: renderers.em ?? DefaultEm,
    table: renderers.table ?? DefaultTable,
    tableHead: renderers.tableHead ?? DefaultTableHead,
    tableBody: renderers.tableBody ?? DefaultTableBody,
    tableRow: renderers.tableRow ?? DefaultTableRow,
    tableHeadCell: renderers.tableHeadCell ?? DefaultTableHeadCell,
    tableCell: renderers.tableCell ?? DefaultTableCell,
  };
  const settings: EngineSettings = {
    slots,
    allowExternalLinks,
    fence: codeBlock ?? slots.codeBlock,
  };

  // Strip HTML tags if requested (useful for legacy content with HTML-wrapped markdown)
  let processedMarkdown = markdown;
  if (stripHtmlTags) {
    processedMarkdown = markdown.replaceAll(/<[^>]*>/g, '');
  }

  const source = keepInvisibleCharacters ? processedMarkdown : normalizeMarkdown(processedMarkdown);

  // rehype-sanitize with defaultSchema (GitHub-style sanitization) handles:
  // - Blocking javascript:, data:, and other dangerous URL protocols
  // - Stripping script tags and dangerous attributes (onclick, onerror, etc.)
  // - Allowing standard HTML tags including strong, em, etc.
  //
  // We only need to add external link filtering in component overrides when allowExternalLinks=false

  // Build sanitize schema, merging any extensions from plugins
  const sanitizeSchema = sanitizeSchemaExtension
    ? {
        ...defaultSchema,
        tagNames: [
          ...new Set([
            ...(defaultSchema.tagNames ?? []),
            ...(sanitizeSchemaExtension.tagNames ?? []),
          ]),
        ],
        // Per-tag concatenation, not a shallow spread: extending a tag the
        // default schema already covers must add to its allowlist, not replace it.
        attributes: mergeAttributes(
          defaultSchema.attributes,
          sanitizeSchemaExtension.attributes
        ),
      }
    : defaultSchema;

  // Sanitization runs last, always. Consumer plugins go first so anything they
  // introduce — raw HTML via rehype-raw, custom elements — still has to pass
  // the schema on the way out.
  const rehypePlugins: MarkdownPluginList = [
    ...(extraRehypePlugins ?? []),
    [rehypeSanitize, sanitizeSchema],
  ];

  // biome-ignore lint/suspicious/noExplicitAny: merges custom element names that react-markdown's `Components` type does not list
  const finalComponents: any = customComponents
    ? { ...components, ...customComponents }
    : components;

  return (
    <EngineContext.Provider value={settings}>
      {heading && <slots.heading level={2}>{heading}</slots.heading>}
      <ReactMarkdown
        remarkPlugins={[remarkGfm, ...(extraRemarkPlugins ?? [])]}
        rehypePlugins={rehypePlugins}
        components={finalComponents}
      >
        {source}
      </ReactMarkdown>
    </EngineContext.Provider>
  );
};
