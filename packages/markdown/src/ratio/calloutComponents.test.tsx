/* @vitest-environment jsdom */

import React from 'react';
import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { calloutComponents, createCalloutComponents } from './calloutComponents';
import { MarkdownContent, type MarkdownCodeBlockProps } from './MarkdownContent';

describe('createCalloutComponents', () => {
  it('gives the same callout component for equal labels, also from a new object', () => {
    const first = createCalloutComponents({ note: 'Merk', tip: 'Tips' });
    const second = createCalloutComponents({ tip: 'Tips', note: 'Merk' });
    expect(second.callout).toBe(first.callout);
  });

  it('gives another component for other labels', () => {
    const merk = createCalloutComponents({ note: 'Merk' });
    const notis = createCalloutComponents({ note: 'Notis' });
    expect(notis.callout).not.toBe(merk.callout);
  });

  it('shares the English component with calloutComponents', () => {
    expect(createCalloutComponents().callout).toBe(calloutComponents.callout);
    expect(createCalloutComponents({}).callout).toBe(calloutComponents.callout);
    // English titles spelled out are the same label set.
    expect(createCalloutComponents({ note: 'Note' }).callout).toBe(calloutComponents.callout);
  });

  it('returns a new object each call, so callers cannot change each other’s', () => {
    expect(createCalloutComponents()).not.toBe(calloutComponents);
  });

  it('keeps what a callout holds mounted when called again during render', () => {
    // The effect runs on mount and when the code changes, which it doesn't.
    const mounts: string[] = [];
    const Fence = ({ code }: MarkdownCodeBlockProps) => {
      React.useEffect(() => {
        mounts.push(code);
      }, [code]);
      return <pre data-testid="fence">{code}</pre>;
    };
    const md = '> [!TIP]\n> ```js\n> const a = 1;\n> ```';
    const page = () => (
      <MarkdownContent
        markdown={md}
        codeBlock={Fence}
        customComponents={createCalloutComponents({ tip: 'Tips' })}
      />
    );
    const { container, rerender } = render(page());
    rerender(page());
    rerender(page());

    expect(container.textContent).toContain('Tips');
    expect(mounts).toEqual(['const a = 1;']);
  });
});
