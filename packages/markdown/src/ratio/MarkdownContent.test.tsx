/* @vitest-environment jsdom */

import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import rehypeRaw from 'rehype-raw';
// mock ratio-ui primitives to avoid style deps
vi.mock('@eventuras/ratio-ui/core/Heading', () => ({
  Heading: (p: any) => <h2 {...p} />,
}));
vi.mock('@eventuras/ratio-ui/core/Text', () => ({
  Text: (p: any) => <p {...p} />,
}));

// import the component under test
import { MarkdownContent, type MarkdownCodeBlockProps } from './MarkdownContent';
import { mergeSanitizeSchemas } from '@eventuras/markdown-react';

describe('MarkdownContent', () => {
  // renders heading when provided
  it('renders a heading', () => {
    render(<MarkdownContent heading="Hello" markdown="Body" />);
    expect(screen.getByRole('heading', { level: 2, name: 'Hello' })).not.toBeNull();
    expect(screen.getByText('Body')).not.toBeNull();
  });

  // renders bold text correctly
  it('renders bold text with **asterisks**', () => {
    const { container } = render(
      <MarkdownContent markdown="Join us for **Amazing Event**, an exciting opportunity." />,
    );
    const strong = container.querySelector('strong');
    expect(strong).not.toBeNull();
    expect(strong?.textContent).toContain('Amazing Event');
  });

  // renders italic text correctly
  it('renders italic text with *asterisks*', () => {
    const { container } = render(<MarkdownContent markdown="This is *emphasized* text." />);
    const em = container.querySelector('em');
    expect(em).not.toBeNull();
    expect(em?.textContent).toContain('emphasized');
  });

  // strips invisible chars by default
  it('sanitizes invisible spaces by default', () => {
    const md = 'Text\u00A0\u200Bend';
    render(<MarkdownContent markdown={md} />);
    expect(screen.getByText('Text end')).not.toBeNull();
  });

  // allows turning off sanitation
  it('respects keepInvisibleCharacters = true', () => {
    const md = '\uFEFFStart';
    render(<MarkdownContent markdown={md} keepInvisibleCharacters={true} />);
    // BOM may still render as empty, assert literal node presence
    expect(screen.getByText('Start')).not.toBeNull();
  });

  // blocks raw HTML by default — rehype-raw is not installed unless asked for
  it('blocks raw HTML by default', () => {
    render(<MarkdownContent markdown={'<div data-x="1">XSS</div>'} />);
    expect(screen.queryByText('XSS')).toBeNull();
  });

  // permits raw HTML only when the consumer supplies rehype-raw
  it('renders raw HTML when rehype-raw is passed via rehypePlugins', () => {
    render(<MarkdownContent markdown={'<div>X</div>'} rehypePlugins={[rehypeRaw]} />);
    expect(screen.getByText('X')).not.toBeNull();
  });

  // sanitization runs after consumer plugins, so raw HTML is still filtered
  it('sanitizes markup introduced by rehypePlugins', () => {
    const { container } = render(
      <MarkdownContent
        markdown={'<div onclick="alert(1)">X</div><script>alert(2)</script>'}
        rehypePlugins={[rehypeRaw]}
      />,
    );
    expect(screen.getByText('X')).not.toBeNull();
    expect(container.querySelector('[onclick]')).toBeNull();
    expect(container.querySelector('script')).toBeNull();
  });

  // blocks external links by default
  it('blocks external links by default', () => {
    const { container } = render(<MarkdownContent markdown={'[go](https://example.com)'} />);
    expect(screen.queryByRole('link')).toBeNull();
    expect(container.textContent).toContain('go');
  });

  // renders external link when allowExternalLinks = true
  it('renders external link when allowExternalLinks = true', () => {
    render(<MarkdownContent markdown={'[go](https://example.com)'} allowExternalLinks={true} />);
    const a = screen.getByRole('link', { name: 'go' }) as HTMLAnchorElement;
    expect(a).not.toBeNull();
    expect(a.href).toMatch(/^https:\/\/example\.com\/?/);
    expect(a.rel).toMatch(/noopener/);
    expect(a.target).toBe('_blank');
  });

  // blocks javascript: links
  it('blocks javascript: links', () => {
    const md = 'Before [x](javascript:alert(1)) After';
    const { container } = render(<MarkdownContent markdown={md} />);

    // no anchors rendered
    expect(screen.queryByRole('link')).toBeNull();

    // content survives
    expect(container.textContent).toContain('Before');
    expect(container.textContent).toContain('After');
    expect(container.textContent).toMatch(/\bx\b/);
  });

  // resolves relative links safely
  it('allows relative links', () => {
    render(<MarkdownContent markdown={'[home](/)'} />);
    const a = screen.getByRole('link', { name: 'home' }) as HTMLAnchorElement;
    expect(a).not.toBeNull();
    expect(a.getAttribute('href')).toBe('/'); // stays relative
  });

  // blocks external images by default
  it('blocks external images by default', () => {
    render(<MarkdownContent markdown={'![alt](https://example.com/a.png)'} />);
    expect(screen.queryByRole('img')).toBeNull();
  });

  // renders external image when allowExternalLinks = true
  it('renders external image when allowExternalLinks = true', () => {
    render(
      <MarkdownContent markdown={'![alt](https://example.com/a.png)'} allowExternalLinks={true} />,
    );
    const img = screen.getByRole('img', { name: 'alt' }) as HTMLImageElement;

    // check attributes (jsdom)
    expect(img.getAttribute('src')).toBe('https://example.com/a.png');
    expect(img.getAttribute('loading')).toBe('lazy');
    expect(img.getAttribute('decoding')).toBe('async');
    expect(img.getAttribute('referrerpolicy')).toBe('no-referrer');
  });

  // rehype-sanitize strips javascript: from src, but the img element still renders (with empty/no src)
  // This is safe - the dangerous URL is removed
  it('sanitizes javascript: image protocols', () => {
    render(<MarkdownContent markdown={'![x](javascript:alert(1))'} />);
    const img = screen.queryByRole('img');
    // Image renders but without the dangerous src
    expect(img).not.toBeNull();
    expect(img?.getAttribute('src')).toBeFalsy();
  });

  // data: URLs for images are allowed by rehype-sanitize's defaultSchema (GitHub's policy)
  // This is intentional - small inline images via data: URLs are a legitimate use case
  it('allows data: image URLs (per GitHub defaults)', () => {
    render(<MarkdownContent markdown={'![x](data:image/png;base64,aaaa)'} />);
    expect(screen.getByRole('img')).not.toBeNull();
  });

  // stripHtmlTags option for legacy content with HTML-wrapped markdown
  it('strips HTML tags when stripHtmlTags = true', () => {
    render(<MarkdownContent markdown={'<p>**Questions?** Contact us</p>'} stripHtmlTags />);
    expect(screen.getByText('Questions?')).not.toBeNull();
    // Bold should be rendered as <strong>
    const strong = document.querySelector('strong');
    expect(strong).not.toBeNull();
    expect(strong?.textContent).toBe('Questions?');
  });

  // unescapes backslash-escaped markdown characters
  it(String.raw`unescapes backslash-escaped markdown (e.g., \*\* from server)`, () => {
    // This simulates data that comes from server with escaped asterisks
    const escapedMarkdown = String.raw`Join us for \*\*Amazing Event\*\*, an exciting opportunity.`;
    const { container } = render(<MarkdownContent markdown={escapedMarkdown} />);
    const strong = container.querySelector('strong');
    expect(strong).not.toBeNull();
    expect(strong?.textContent).toContain('Amazing Event');
  });

  describe('remarkCallout', () => {
    // Lazy import to avoid hoisting issues with vi.mock
    const setup = async () => {
      const { remarkCallout } = await import('@eventuras/markdown-react');
      const { calloutComponents } = await import('./calloutComponents');
      const { calloutSanitizeSchema } = await import('@eventuras/markdown-react');
      return { remarkCallout, calloutComponents, calloutSanitizeSchema };
    };

    it('renders a NOTE callout', async () => {
      const { remarkCallout, calloutComponents, calloutSanitizeSchema } = await setup();
      const md = '> [!NOTE]\n> This is a note.';
      const { container } = render(
        <MarkdownContent
          markdown={md}
          remarkPlugins={[remarkCallout]}
          customComponents={calloutComponents}
          sanitizeSchemaExtension={calloutSanitizeSchema}
        />,
      );
      // `callout` only exists as an intermediate hast node: react-markdown
      // swaps it for the Panel component, so no <callout> element ever reaches
      // the DOM. Assert on the transform and on what actually renders instead.
      expect(container.querySelector('blockquote')).toBeNull();
      expect(container.textContent).toContain('Note');
      expect(container.textContent).toContain('This is a note.');
    });

    it('renders a WARNING callout', async () => {
      const { remarkCallout, calloutComponents, calloutSanitizeSchema } = await setup();
      const md = '> [!WARNING]\n> Be careful here.';
      const { container } = render(
        <MarkdownContent
          markdown={md}
          remarkPlugins={[remarkCallout]}
          customComponents={calloutComponents}
          sanitizeSchemaExtension={calloutSanitizeSchema}
        />,
      );
      expect(container.querySelector('blockquote')).toBeNull();
      expect(container.textContent).toContain('Warning');
      expect(container.textContent).toContain('Be careful here.');
    });

    // With rehype-raw the tree is re-parsed from HTML, and the type comes
    // back as the hast property `dataCalloutType` instead of the
    // `data-callout-type` key `remarkCallout` writes. Sanitization must keep
    // both, or every alert falls back to NOTE.
    it('keeps the alert type with rehype-raw', () => {
      const { container } = render(
        <MarkdownContent
          markdown={'> [!WARNING]\n> Be careful here.'}
          rehypePlugins={[rehypeRaw]}
        />,
      );
      expect(container.textContent).toContain('Warning');
      expect(container.textContent).not.toContain('Note');
    });

    it('keeps the type of a callout written as raw HTML', () => {
      const { container } = render(
        <MarkdownContent
          markdown={'<callout data-callout-type="CAUTION">Mind the gap.</callout>'}
          rehypePlugins={[rehypeRaw]}
        />,
      );
      expect(container.textContent).toContain('Caution');
      expect(container.textContent).toContain('Mind the gap.');
      expect(container.textContent).not.toContain('Note');
    });

    it('leaves regular blockquotes unchanged', async () => {
      const { remarkCallout, calloutComponents, calloutSanitizeSchema } = await setup();
      const md = '> Just a regular quote.';
      const { container } = render(
        <MarkdownContent
          markdown={md}
          remarkPlugins={[remarkCallout]}
          customComponents={calloutComponents}
          sanitizeSchemaExtension={calloutSanitizeSchema}
        />,
      );
      expect(container.querySelector('callout')).toBeNull();
      expect(container.querySelector('blockquote')).not.toBeNull();
    });

    const ALL_ALERTS = ['NOTE', 'TIP', 'IMPORTANT', 'WARNING', 'CAUTION']
      .map((type) => `> [!${type}]\n> Body of ${type.toLowerCase()}.`)
      .join('\n\n');

    it('renders GitHub alerts by default, each with its icon and title', () => {
      const { container } = render(<MarkdownContent markdown={ALL_ALERTS} />);
      expect(container.querySelector('blockquote')).toBeNull();
      const panels = container.querySelectorAll('[data-status]');
      expect([...panels].map((p) => p.getAttribute('data-status'))).toEqual([
        'info',
        'success',
        'neutral',
        'warning',
        'error',
      ]);
      for (const [i, title] of ['Note', 'Tip', 'Important', 'Warning', 'Caution'].entries()) {
        const panel = panels[i]!;
        expect(panel.textContent).toContain(title);
        expect(panel.querySelector('svg')).not.toBeNull();
        // Static content: not announced as a live region.
        expect(panel.getAttribute('role')).toBeNull();
      }
      expect(panels[4]!.textContent).toContain('Body of caution.');
    });

    it('translates the titles through labels.callouts', () => {
      const { container } = render(
        <MarkdownContent
          markdown={'> [!TIP]\n> Øv litt hver dag.'}
          labels={{ callouts: { tip: 'Tips' } }}
        />,
      );
      expect(container.textContent).toContain('Tips');
      expect(container.textContent).not.toContain('Tip Øv');
    });

    it('keeps what a callout holds mounted when it renders again with equal labels', () => {
      // The effect runs on mount and when the code changes, which it doesn't.
      const mounts: string[] = [];
      const Fence = ({ code }: MarkdownCodeBlockProps) => {
        React.useEffect(() => {
          mounts.push(code);
        }, [code]);
        return <pre data-testid="fence">{code}</pre>;
      };
      const md = '> [!TIP]\n> ```js\n> const a = 1;\n> ```';
      const { container, rerender } = render(
        <MarkdownContent markdown={md} codeBlock={Fence} labels={{ callouts: { tip: 'Tips' } }} />,
      );
      // A new labels object with the same titles: one component, no remount.
      rerender(
        <MarkdownContent markdown={md} codeBlock={Fence} labels={{ callouts: { tip: 'Tips' } }} />,
      );
      expect(mounts).toEqual(['const a = 1;']);

      // New titles (a language switch) give another component; the callout
      // may remount, and it shows the new title.
      rerender(
        <MarkdownContent markdown={md} codeBlock={Fence} labels={{ callouts: { tip: 'Råd' } }} />,
      );
      expect(container.textContent).toContain('Råd');
      expect(container.textContent).not.toContain('Tips');
    });

    it('keeps alerts as plain blockquotes with callouts={false}', () => {
      const { container } = render(
        <MarkdownContent markdown={'> [!NOTE]\n> Plain.'} callouts={false} />,
      );
      expect(container.querySelector('blockquote')?.textContent).toContain('[!NOTE]');
    });

    it("lets the caller's callout override win", () => {
      const Custom = ({ children }: { children?: React.ReactNode }) => (
        <aside data-testid="custom-callout">{children}</aside>
      );
      render(
        <MarkdownContent markdown={'> [!NOTE]\n> Mine.'} customComponents={{ callout: Custom }} />,
      );
      expect(screen.getByTestId('custom-callout').textContent).toContain('Mine.');
    });
  });

  describe('sanitize schema merging', () => {
    it('keeps the attributes of every schema naming the same tag', () => {
      const merged = mergeSanitizeSchemas(
        { tagNames: ['callout'], attributes: { callout: ['data-callout-type'] } },
        { tagNames: ['callout'], attributes: { callout: ['data-level'] } },
      );
      expect(merged.attributes?.callout).toEqual(['data-callout-type', 'data-level']);
      expect(merged.tagNames).toEqual(['callout']);
    });

    it('keeps default attributes when an extension names the same tag', () => {
      // Replacing instead of merging here would drop `href` from the allowlist
      // and quietly break every link on the page.
      const { container } = render(
        <MarkdownContent
          markdown="[Home](/home)"
          sanitizeSchemaExtension={{ attributes: { a: ['data-track'] } }}
        />,
      );
      expect(container.querySelector('a')?.getAttribute('href')).toBe('/home');
    });
  });

  describe('codeBlock override', () => {
    const fence = '```ts\nconst x = 1;\n```';

    it('renders fences with the override, passing code and language', () => {
      let seen: MarkdownCodeBlockProps | undefined;
      const Custom = (props: MarkdownCodeBlockProps) => {
        seen = props;
        return <div data-testid="custom-fence">{props.code}</div>;
      };
      render(<MarkdownContent markdown={fence} codeBlock={Custom} />);
      expect(screen.getByTestId('custom-fence').textContent).toContain('const x = 1;');
      expect(seen?.code).toBe('const x = 1;'); // trailing newline stripped
      expect(seen?.language).toBe('ts');
    });

    it("passes language 'Text' for fences without a language", () => {
      let seen: MarkdownCodeBlockProps | undefined;
      const Custom = (props: MarkdownCodeBlockProps) => {
        seen = props;
        return null;
      };
      render(<MarkdownContent markdown={'```\nplain\n```'} codeBlock={Custom} />);
      expect(seen?.language).toBe('Text');
    });

    it('forwards the chrome flags the default rendering uses', () => {
      // A CodeBlock-compatible override must look like the built-in one —
      // dropping these flags would silently add line numbers etc. to fences.
      let seen: MarkdownCodeBlockProps | undefined;
      const Custom = (props: MarkdownCodeBlockProps) => {
        seen = props;
        return null;
      };
      render(<MarkdownContent markdown={fence} codeBlock={Custom} />);
      expect(seen).toMatchObject({
        showLineNumbers: false,
        showDownload: false,
        showCollapse: false,
      });
    });

    it('leaves inline code as InlineCode when an override is set', () => {
      const Custom = () => <div data-testid="custom-fence" />;
      const { container } = render(
        <MarkdownContent markdown={'Inline `code` here'} codeBlock={Custom} />,
      );
      expect(screen.queryByTestId('custom-fence')).toBeNull();
      expect(container.querySelector('code')?.textContent).toContain('code');
    });
  });
  it('renders GFM tables as the ratio-ui Table, keeping column alignment', () => {
    const { container } = render(<MarkdownContent markdown={'| A | B |\n|:--|--:|\n| 1 | 2 |'} />);
    const table = container.querySelector('table');
    // Table wraps the element in its horizontal-scroll container.
    expect(table?.parentElement?.className).toContain('overflow-x-auto');
    expect(table?.className).toContain('border-collapse');
    const [left, right] = container.querySelectorAll<HTMLElement>('thead th');
    expect(left?.className).toContain('font-semibold');
    expect(right?.style.textAlign).toBe('right');
    const cells = container.querySelectorAll<HTMLElement>('tbody td');
    expect([...cells].map((c) => c.style.textAlign)).toEqual(['left', 'right']);
    expect(container.querySelector('tbody tr')?.className).toContain('border-b');
  });
});
