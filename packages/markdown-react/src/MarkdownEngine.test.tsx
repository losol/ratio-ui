/* @vitest-environment jsdom */

import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import rehypeRaw from 'rehype-raw';
import { MarkdownEngine, type MarkdownRenderers, type MarkdownCodeBlockProps } from './index';

// A minimal plain-HTML renderer set — the engine must be fully usable
// without any design system.
const renderers: MarkdownRenderers = {
  heading: ({ level, children, ...rest }) => {
    const Tag = `h${level}` as const;
    return <Tag {...rest}>{children}</Tag>;
  },
  paragraph: ({ children, ...rest }) => <p {...rest}>{children}</p>,
  link: ({ href, children, ...rest }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
  list: ({ ordered, children, ...rest }) =>
    ordered ? <ol {...rest}>{children}</ol> : <ul {...rest}>{children}</ul>,
  listItem: ({ children, ...rest }) => <li {...rest}>{children}</li>,
  blockquote: ({ cite, children, ...rest }) => (
    <blockquote cite={cite} {...rest}>
      {children}
    </blockquote>
  ),
  inlineCode: ({ children, ...rest }) => <code {...rest}>{children}</code>,
  codeBlock: ({ code, language }) => (
    <pre data-testid="fence" data-language={language}>
      {code}
    </pre>
  ),
  divider: ({ className }) => <hr className={className} />,
};

const engine = (props: Partial<React.ComponentProps<typeof MarkdownEngine>>) => (
  <MarkdownEngine renderers={renderers} {...props} />
);

describe('MarkdownEngine', () => {
  it('renders headings and paragraphs through the renderer slots', () => {
    render(engine({ markdown: '## Section\n\nBody text' }));
    expect(screen.getByRole('heading', { level: 2, name: 'Section' })).not.toBeNull();
    expect(screen.getByText('Body text')).not.toBeNull();
  });

  it('renders the heading prop at level 2', () => {
    render(engine({ heading: 'Title', markdown: 'x' }));
    expect(screen.getByRole('heading', { level: 2, name: 'Title' })).not.toBeNull();
  });

  it('blocks external links by default and allows them on opt-in', () => {
    const md = '[go](https://example.com)';
    const { container, rerender } = render(engine({ markdown: md }));
    expect(screen.queryByRole('link')).toBeNull();
    expect(container.textContent).toContain('go');

    rerender(engine({ markdown: md, allowExternalLinks: true }));
    expect(screen.getByRole('link', { name: 'go' }).getAttribute('href')).toBe(
      'https://example.com',
    );
  });

  it('runs sanitization after consumer rehype plugins', () => {
    const { container } = render(
      engine({
        markdown: '<div onclick="alert(1)">X</div><script>alert(2)</script>',
        rehypePlugins: [rehypeRaw],
      }),
    );
    expect(screen.getByText('X')).not.toBeNull();
    expect(container.querySelector('[onclick]')).toBeNull();
    expect(container.querySelector('script')).toBeNull();
  });

  it('extracts fences to the codeBlock renderer with code and language', () => {
    render(engine({ markdown: '```ts\nconst x = 1;\n```' }));
    const fence = screen.getByTestId('fence');
    expect(fence.getAttribute('data-language')).toBe('ts');
    expect(fence.textContent).toContain('const x = 1;');
  });

  it('lets the codeBlock prop override the renderer set', () => {
    let seen: MarkdownCodeBlockProps | undefined;
    const Override = (props: MarkdownCodeBlockProps) => {
      seen = props;
      return <div data-testid="override" />;
    };
    render(engine({ markdown: '```\nplain\n```', codeBlock: Override }));
    expect(screen.getByTestId('override')).not.toBeNull();
    expect(seen).toMatchObject({
      code: 'plain',
      language: 'Text',
      showLineNumbers: false,
      showDownload: false,
      showCollapse: false,
    });
  });

  it('keeps inline code in the inlineCode renderer', () => {
    const { container } = render(engine({ markdown: 'Inline `code` here' }));
    expect(screen.queryByTestId('fence')).toBeNull();
    expect(container.querySelector('code')?.textContent).toContain('code');
  });

  it('forwards sanitized ids so GFM footnote anchors survive', () => {
    const { container } = render(engine({ markdown: 'Text[^1]\n\n[^1]: The note.' }));
    // Prefix-agnostic: gfm + sanitize each clobber-prefix the id. What matters
    // is that the renderer received and rendered it.
    expect(container.querySelector('a[id*="fnref"]')).not.toBeNull();
  });

  it('falls back to plain strong/em defaults when the slots are omitted', () => {
    const { container } = render(engine({ markdown: 'a **b** *c*' }));
    expect(container.querySelector('strong')?.textContent).toContain('b');
    expect(container.querySelector('em')?.textContent).toContain('c');
  });

  const TABLE_MD = '| Left | Center | Right |\n|:--|:-:|--:|\n| 1 | **2** | 3 |';

  it('renders GFM tables as plain elements when the table slots are omitted', () => {
    const { container } = render(engine({ markdown: TABLE_MD }));
    expect(container.querySelectorAll('table thead tr th')).toHaveLength(3);
    expect(container.querySelectorAll('table tbody tr td')).toHaveLength(3);
    expect(container.querySelector('td strong')?.textContent).toBe('2');
  });

  it('routes GFM tables through the table slots with column alignment', () => {
    const tagged =
      (name: string, Tag: 'table' | 'thead' | 'tbody' | 'tr' | 'th' | 'td') =>
      (props: React.HTMLAttributes<HTMLElement>) => <Tag data-slot={name} {...props} />;
    const { container } = render(
      <MarkdownEngine
        markdown={TABLE_MD}
        renderers={{
          ...renderers,
          table: tagged('table', 'table'),
          tableHead: tagged('tableHead', 'thead'),
          tableBody: tagged('tableBody', 'tbody'),
          tableRow: tagged('tableRow', 'tr'),
          tableHeadCell: tagged('tableHeadCell', 'th'),
          tableCell: tagged('tableCell', 'td'),
        }}
      />,
    );
    for (const slot of ['table', 'tableHead', 'tableBody', 'tableRow']) {
      expect(container.querySelector(`[data-slot="${slot}"]`)).not.toBeNull();
    }
    const heads = container.querySelectorAll<HTMLElement>('th[data-slot="tableHeadCell"]');
    const cells = container.querySelectorAll<HTMLElement>('td[data-slot="tableCell"]');
    expect([...heads].map((h) => h.style.textAlign)).toEqual(['left', 'center', 'right']);
    expect([...cells].map((c) => c.style.textAlign)).toEqual(['left', 'center', 'right']);
  });

  it('keeps rendered elements mounted when the engine renders again', () => {
    // A stateful renderer, like a highlighter or a diagram: it must survive
    // its parent rendering again with the same document.
    // The effect runs on mount and when the code changes, which it doesn't.
    const mounts: string[] = [];
    const Fence = ({ code }: MarkdownCodeBlockProps) => {
      React.useEffect(() => {
        mounts.push(code);
      }, [code]);
      return <pre data-testid="fence">{code}</pre>;
    };
    const md = '# Title\n\n[link](/x)\n\n```js\nconst a = 1;\n```';
    const { rerender } = render(engine({ markdown: md, codeBlock: Fence }));
    const heading = screen.getByRole('heading', { level: 1 });

    rerender(engine({ markdown: md, codeBlock: Fence }));
    rerender(engine({ markdown: md, codeBlock: Fence, allowExternalLinks: true }));

    expect(mounts).toEqual(['const a = 1;']);
    expect(screen.getByRole('heading', { level: 1 })).toBe(heading);
  });

  it('keeps rendered elements mounted when the renderer set is a new object', () => {
    // Overrides are made per slot component, so a renderer set rebuilt on
    // every render, with the same components in it, remounts nothing.
    const mounts: string[] = [];
    const Fence = ({ code }: MarkdownCodeBlockProps) => {
      React.useEffect(() => {
        mounts.push(code);
      }, [code]);
      return <pre data-testid="fence">{code}</pre>;
    };
    const md = '# Title\n\n```js\nconst a = 1;\n```';
    const page = () => (
      <MarkdownEngine markdown={md} renderers={{ ...renderers, codeBlock: Fence }} />
    );
    const { rerender } = render(page());
    const heading = screen.getByRole('heading', { level: 1 });

    rerender(page());
    rerender(page());

    expect(mounts).toEqual(['const a = 1;']);
    expect(screen.getByRole('heading', { level: 1 })).toBe(heading);
  });

  it('renders again with new settings without remounting', () => {
    const md = '[go](https://example.com)';
    const { container, rerender } = render(engine({ markdown: md }));
    expect(container.querySelector('a')).toBeNull();
    rerender(engine({ markdown: md, allowExternalLinks: true }));
    expect(container.querySelector('a')?.getAttribute('href')).toBe('https://example.com');

    const Other = ({ code }: MarkdownCodeBlockProps) => <pre data-testid="other">{code}</pre>;
    rerender(engine({ markdown: '```\nx\n```' }));
    expect(screen.getByTestId('fence').textContent).toBe('x');
    rerender(engine({ markdown: '```\nx\n```', codeBlock: Other }));
    expect(screen.getByTestId('other').textContent).toBe('x');
  });
});
