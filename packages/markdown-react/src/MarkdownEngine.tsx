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
const DefaultTableCell: NonNullable<MarkdownRenderers['tableCell']> = (props) => <td {...props} />;

type ResolvedRenderers = Required<MarkdownRenderers>;

/** The component react-markdown takes for an element, without tag-name aliases. */
type Override<Tag extends keyof Components> = Exclude<Components[Tag], string | undefined>;

/**
 * Element overrides are made from the components they render and reused: one
 * override per renderer slot component (and per `codeBlock`), made the first
 * time that component is seen and cached for as long as it lives.
 *
 * Settings cannot come from context: this module must load in a React Server
 * Component, where React has no `createContext`. So each override closes over
 * the slot it renders. Making them during render would hand React new
 * component types each time, and React would remount all they render — every
 * paragraph, link and code block, with whatever state they held: a
 * highlighted fence, a drawn diagram, a running widget. Keyed by the slot
 * component, the same renderers give the same overrides on every render, and
 * a new renderer set re-renders the elements whose slots did not change.
 */
const perComponent = <Slot extends object, Made>(make: (slot: Slot) => Made) => {
  const made = new WeakMap<Slot, Made>();
  return (slot: Slot): Made => {
    let override = made.get(slot);
    if (!override) {
      override = make(slot);
      made.set(slot, override);
    }
    return override;
  };
};

// Translate react-markdown's element overrides into renderer-slot calls.
// Slots never see hast `node`s, and HTML's deprecated `color` attribute is
// dropped where react-markdown's types carry it (it collides with
// design-system color props).

/**
 * Two link overrides per `link` slot: one that lets external URLs through
 * and one that does not. Switching `allowExternalLinks` switches between
 * them, which remounts the links (only the links).
 */
const linkOverrides = perComponent((Link: ResolvedRenderers['link']) => {
  const make = (allowExternalLinks: boolean): Override<'a'> => {
    // biome-ignore lint/correctness/noComponentHookFactories: made once per `link` component and cached by `perComponent`, not during a render
    const MarkdownLink: Override<'a'> = ({ node, href, children, ...props }) => {
      // Block external links if not allowed (rehype-sanitize already handles dangerous protocols)
      if (!allowExternalLinks && isExternalUrl(href)) {
        return <span>{children}</span>;
      }
      return (
        <Link href={href || ''} {...props}>
          {children}
        </Link>
      );
    };
    return MarkdownLink;
  };
  return { allowed: make(true), blocked: make(false) };
});

/** As `linkOverrides`, for images. */
const imageOverrides = perComponent((Image: ResolvedRenderers['image']) => {
  const make = (allowExternalLinks: boolean): Override<'img'> => {
    // biome-ignore lint/correctness/noComponentHookFactories: made once per `image` component and cached by `perComponent`, not during a render
    const MarkdownImage: Override<'img'> = ({ node, src, alt, ...props }) => {
      // Block external images if not allowed (rehype-sanitize already handles dangerous protocols)
      if (!allowExternalLinks && isExternalUrl(src)) {
        return null;
      }
      return <Image src={src} alt={alt} {...props} />;
    };
    return MarkdownImage;
  };
  return { allowed: make(true), blocked: make(false) };
});

const paragraphOverride = perComponent((Paragraph: ResolvedRenderers['paragraph']) => {
  const MarkdownParagraph: Override<'p'> = ({ node, color, children, ...props }) => (
    <Paragraph {...props}>{children}</Paragraph>
  );
  return MarkdownParagraph;
});

/** The six heading overrides (`h1` to `h6`) for a `heading` slot. */
const headingOverrides = perComponent((Heading: ResolvedRenderers['heading']) => {
  const make = (level: 1 | 2 | 3 | 4 | 5 | 6): Override<'h1'> => {
    // biome-ignore lint/correctness/noComponentHookFactories: made once per `heading` component and cached by `perComponent`, not during a render
    const MarkdownHeading: Override<'h1'> = ({ node, children, ...props }) => (
      <Heading level={level} {...props}>
        {children}
      </Heading>
    );
    return MarkdownHeading;
  };
  return { h1: make(1), h2: make(2), h3: make(3), h4: make(4), h5: make(5), h6: make(6) };
});

/** Both list overrides (`ul`, `ol`) for a `list` slot. */
const listOverrides = perComponent((List: ResolvedRenderers['list']) => {
  const MarkdownUnorderedList: Override<'ul'> = ({ node, ...props }) => (
    <List ordered={false} {...props} />
  );
  const MarkdownOrderedList: Override<'ol'> = ({ node, ...props }) => (
    <List ordered={true} {...props} />
  );
  return { ul: MarkdownUnorderedList, ol: MarkdownOrderedList };
});

const listItemOverride = perComponent((ListItem: ResolvedRenderers['listItem']) => {
  const MarkdownListItem: Override<'li'> = ({ node, ...props }) => <ListItem {...props} />;
  return MarkdownListItem;
});

const blockquoteOverride = perComponent((Blockquote: ResolvedRenderers['blockquote']) => {
  const MarkdownBlockquote: Override<'blockquote'> = ({ children, className, cite }) => (
    <Blockquote className={className} cite={cite}>
      {children}
    </Blockquote>
  );
  return MarkdownBlockquote;
});

const codeOverride = perComponent((InlineCode: ResolvedRenderers['inlineCode']) => {
  const MarkdownCode: Override<'code'> = ({ node, className, children, ...props }) => {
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
    return <InlineCode className={className}>{children}</InlineCode>;
  };
  return MarkdownCode;
});

/** The `pre` override for a fence component: `codeBlock`, else the `codeBlock` slot. */
const preOverride = perComponent((FenceBlock: React.ComponentType<MarkdownCodeBlockProps>) => {
  const MarkdownPre: Override<'pre'> = ({ children }) => {
    // react-markdown wraps a fence as `<pre><code class="language-…">…</code></pre>`.
    // Pull the text + language out of that single <code> child and hand the
    // codeBlock renderer a plain `{ code, language }` call instead of a
    // bare, hardcoded-grey <pre>.
    const codeEl = Array.isArray(children) ? children[0] : children;
    const codeProps =
      codeEl && typeof codeEl === 'object' && 'props' in codeEl
        ? (codeEl as React.ReactElement<{ className?: string; children?: React.ReactNode }>).props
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
  return MarkdownPre;
});

const dividerOverride = perComponent((Divider: ResolvedRenderers['divider']) => {
  const MarkdownDivider: Override<'hr'> = ({ className }) => <Divider className={className} />;
  return MarkdownDivider;
});

const strongOverride = perComponent((Strong: ResolvedRenderers['strong']) => {
  const MarkdownStrong: Override<'strong'> = ({ node, ...props }) => <Strong {...props} />;
  return MarkdownStrong;
});

const emOverride = perComponent((Em: ResolvedRenderers['em']) => {
  const MarkdownEm: Override<'em'> = ({ node, ...props }) => <Em {...props} />;
  return MarkdownEm;
});

// GFM tables. Cells carry their column alignment as `style.textAlign`.
const tableOverride = perComponent((Table: ResolvedRenderers['table']) => {
  const MarkdownTable: Override<'table'> = ({ node, ...props }) => <Table {...props} />;
  return MarkdownTable;
});

const tableHeadOverride = perComponent((TableHead: ResolvedRenderers['tableHead']) => {
  const MarkdownTableHead: Override<'thead'> = ({ node, ...props }) => <TableHead {...props} />;
  return MarkdownTableHead;
});

const tableBodyOverride = perComponent((TableBody: ResolvedRenderers['tableBody']) => {
  const MarkdownTableBody: Override<'tbody'> = ({ node, ...props }) => <TableBody {...props} />;
  return MarkdownTableBody;
});

const tableRowOverride = perComponent((TableRow: ResolvedRenderers['tableRow']) => {
  const MarkdownTableRow: Override<'tr'> = ({ node, ...props }) => <TableRow {...props} />;
  return MarkdownTableRow;
});

const tableHeadCellOverride = perComponent((TableHeadCell: ResolvedRenderers['tableHeadCell']) => {
  const MarkdownTableHeadCell: Override<'th'> = ({ node, ...props }) => (
    <TableHeadCell {...props} />
  );
  return MarkdownTableHeadCell;
});

const tableCellOverride = perComponent((TableCell: ResolvedRenderers['tableCell']) => {
  const MarkdownTableCell: Override<'td'> = ({ node, ...props }) => <TableCell {...props} />;
  return MarkdownTableCell;
});

/**
 * The element overrides for a renderer set. Each comes from its cache, so the
 * same slot components always give the same override components.
 */
const overridesFor = (
  slots: ResolvedRenderers,
  allowExternalLinks: boolean,
  fence: React.ComponentType<MarkdownCodeBlockProps>,
): Components => {
  const policy = allowExternalLinks ? 'allowed' : 'blocked';
  const lists = listOverrides(slots.list);
  return {
    a: linkOverrides(slots.link)[policy],
    img: imageOverrides(slots.image)[policy],
    p: paragraphOverride(slots.paragraph),
    ...headingOverrides(slots.heading),
    ul: lists.ul,
    ol: lists.ol,
    li: listItemOverride(slots.listItem),
    blockquote: blockquoteOverride(slots.blockquote),
    code: codeOverride(slots.inlineCode),
    pre: preOverride(fence),
    hr: dividerOverride(slots.divider),
    strong: strongOverride(slots.strong),
    em: emOverride(slots.em),
    table: tableOverride(slots.table),
    thead: tableHeadOverride(slots.tableHead),
    tbody: tableBodyOverride(slots.tableBody),
    tr: tableRowOverride(slots.tableRow),
    th: tableHeadCellOverride(slots.tableHeadCell),
    td: tableCellOverride(slots.tableCell),
  };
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
  const components = overridesFor(slots, allowExternalLinks, codeBlock ?? slots.codeBlock);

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
        attributes: mergeAttributes(defaultSchema.attributes, sanitizeSchemaExtension.attributes),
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
    <>
      {heading && <slots.heading level={2}>{heading}</slots.heading>}
      <ReactMarkdown
        remarkPlugins={[remarkGfm, ...(extraRemarkPlugins ?? [])]}
        rehypePlugins={rehypePlugins}
        components={finalComponents}
      >
        {source}
      </ReactMarkdown>
    </>
  );
};
