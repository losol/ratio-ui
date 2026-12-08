import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { CodeBlock } from '@eventuras/ratio-ui/core/CodeBlock';
import React from 'react';
import { renderToReadableStream } from 'react-server-dom-parcel/server';
import { describe, expect, it } from 'vitest';
import { MarkdownContent } from '../index';

// `MarkdownContent` from a React Server Component. This file runs in the
// `@eventuras/markdown (react-server)` Vitest project (vitest.rsc.config.ts):
// every module loads with the `react-server` export condition, so `react` is
// React's server build, and `'use client'` modules are client references.
// Importing `../index` is the first check: a module without `'use client'`
// that calls `createContext` fails right there.
//
// Each tree renders with React's RSC renderer to the payload a framework
// sends to the browser. React reports what it cannot send to a client
// component, such as a function or a class instance, through `onError`, and
// any error fails the test. `rscToHtml.mjs` then turns the payload into HTML
// in a process without the `react-server` condition, as a framework does for
// the first page load.

/** Renders a server component tree to an RSC payload. */
const renderPayload = async (node: React.ReactNode) => {
  const errors: unknown[] = [];
  const stream = renderToReadableStream(node, {
    onError: (error) => {
      errors.push(error);
    },
    // In development React also sends each component's props, owner and
    // stack. They go to this channel, so the payload holds only what the
    // client renders.
    debugChannel: { writable: new WritableStream() },
  });
  const payload = await new Response(stream).text();
  if (errors.length > 0) throw new AggregateError(errors, 'The server render failed');
  return payload;
};

/** Decodes an RSC payload and renders it to HTML with `react-dom`. */
const renderHtml = (payload: string) => {
  const { html, errors } = JSON.parse(
    execFileSync(process.execPath, [fileURLToPath(new URL('./rscToHtml.mjs', import.meta.url))], {
      input: payload,
      encoding: 'utf8',
    }),
  ) as { html: string; errors: string[] };
  expect(errors).toEqual([]);
  return html;
};

const MARKDOWN = [
  '## Opening hours',
  '',
  'We open at **nine**. See [the map](/map).',
  '',
  '> [!NOTE]',
  '> Bring your ticket.',
  '',
  '> [!WARNING]',
  '> The doors close at ten.',
  '',
  '```ts',
  'const open = 9;',
  '```',
  '',
  '| Day | Hours |',
  '|:--|--:|',
  '| Monday | 9–17 |',
].join('\n');

describe('MarkdownContent in a React Server Component', () => {
  it('loads React’s server build', () => {
    // Guards the setup: with the default `react`, this file proves nothing.
    expect((React as { createContext?: unknown }).createContext).toBeUndefined();
  });

  it('fails when a server component passes a function to a client component', async () => {
    // Guards the setup: `CodeBlock` is a `'use client'` module, so this is
    // the error a server component framework would report.
    await expect(
      renderPayload(<CodeBlock code="x" labels={{ lineCount: (n) => `${n} lines` }} />),
    ).rejects.toMatchObject({
      errors: [
        expect.objectContaining({
          message: expect.stringContaining(
            'Functions cannot be passed directly to Client Components',
          ),
        }),
      ],
    });
  });

  it('renders markdown, GitHub alerts included', async () => {
    const payload = await renderPayload(<MarkdownContent markdown={MARKDOWN} />);
    expect(payload).toContain('"children":"Opening hours"');
    expect(payload).toContain('"href":"/map"');
    expect(payload).toContain('"Bring your ticket."');
    expect(payload).toContain('"children":"Note"');
    expect(payload).toContain('"children":"Warning"');
    // The code block is a client component: its props travel in the payload.
    expect(payload).toMatch(/I\["\$\w+","CodeBlock",\[\]\]/);
    expect(payload).toContain('{"code":"const open = 9;","language":"ts"');
    expect(payload).toContain('"children":"Monday"');

    const html = renderHtml(payload);
    expect(html).toMatch(/<h2[^>]*>Opening hours<\/h2>/);
    expect(html).toMatch(/<a href="\/map"[^>]*>the map<\/a>/);
    expect(html).toMatch(/>Note<\/span>/);
    expect(html).toMatch(/>Warning<\/span>/);
    expect(html).toContain('Bring your ticket.');
    expect(html).toContain('const open = 9;');
    expect(html).toMatch(/<td[^>]*>Monday<\/td>/);
  });

  it('renders translated alert titles from labels', async () => {
    const payload = await renderPayload(
      <MarkdownContent
        markdown={MARKDOWN}
        labels={{ callouts: { note: 'Merk', warning: 'Advarsel' } }}
      />,
    );
    expect(payload).toContain('"children":"Merk"');
    expect(payload).toContain('"children":"Advarsel"');
    expect(payload).not.toContain('"children":"Note"');
    expect(payload).not.toContain('"children":"Warning"');

    const html = renderHtml(payload);
    expect(html).toMatch(/>Merk<\/span>/);
    expect(html).toMatch(/>Advarsel<\/span>/);
    expect(html).not.toContain('>Note<');
  });

  it('renders alerts as blockquotes with callouts={false}', async () => {
    const payload = await renderPayload(<MarkdownContent markdown={MARKDOWN} callouts={false} />);
    expect(payload).toContain('[!NOTE]');
    expect(payload).not.toContain('"children":"Note"');

    const html = renderHtml(payload);
    expect(html).toMatch(/<blockquote[^>]*>[\s\S]*\[!NOTE\]/);
  });
});
