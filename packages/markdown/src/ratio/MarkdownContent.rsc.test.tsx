import React from 'react';
import { describe, expect, it } from 'vitest';
import { MarkdownContent } from '../index';

// `MarkdownContent` from a React Server Component. This file runs in the
// `@eventuras/markdown (react-server)` Vitest project (vitest.rsc.config.ts):
// every module loads with the `react-server` export condition, so `react` is
// React's server build, and `'use client'` modules are client references.
// Importing `../index` is the first check: a module without `'use client'`
// that calls `createContext` fails right there.

const CLIENT_REFERENCE = Symbol.for('react.client.reference');
const FORWARD_REF = Symbol.for('react.forward_ref');
const MEMO = Symbol.for('react.memo');
const LAZY = Symbol.for('react.lazy');

type ClientReference = { $$typeof: symbol; $$id: string };
type AnyProps = Record<string, unknown> & { children?: React.ReactNode };

const isClientReference = (value: unknown): value is ClientReference =>
  (typeof value === 'function' || (typeof value === 'object' && value !== null)) &&
  (value as { $$typeof?: unknown }).$$typeof === CLIENT_REFERENCE;

const escapeText = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

const attributes = (props: AnyProps) =>
  Object.entries(props)
    .filter(([name, value]) => name !== 'children' && ['string', 'number'].includes(typeof value))
    .map(
      ([name, value]) => ` ${name === 'className' ? 'class' : name}="${escapeText(String(value))}"`,
    )
    .join('');

/**
 * Throws for a prop React's server renderer could not send to a client
 * component: a function that is not a client reference, or a class instance.
 */
const checkSerializable = (value: unknown, path: string): void => {
  if (value === null || typeof value !== 'object') {
    if (typeof value === 'function' && !isClientReference(value)) {
      throw new Error(`${path}: functions cannot be passed to client components`);
    }
    return;
  }
  if (React.isValidElement(value) || isClientReference(value)) return;
  if (Array.isArray(value)) {
    value.forEach((v, i) => {
      checkSerializable(v, `${path}[${i}]`);
    });
    return;
  }
  const proto = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null) {
    throw new Error(`${path}: only plain objects can be passed to client components`);
  }
  for (const [key, v] of Object.entries(value)) checkSerializable(v, `${path}.${key}`);
};

/**
 * Renders a tree the way a React Server Component renderer does, to an
 * HTML-like string: server components are called with React's server build,
 * and a client component becomes `<client-component id="…">` around the
 * children the server rendered for it. Enough to show that a tree renders on
 * the server; the RSC wire format itself is not the point.
 */
const renderServer = async (node: React.ReactNode): Promise<string> => {
  if (node === null || node === undefined || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return escapeText(String(node));
  if (typeof node === 'bigint') return String(node);
  if (Array.isArray(node)) return (await Promise.all(node.map(renderServer))).join('');
  if (node instanceof Promise) return renderServer(await node);
  if (!React.isValidElement<AnyProps>(node)) {
    throw new Error(`Cannot render ${Object.prototype.toString.call(node)} on the server`);
  }

  const { type, props } = node;
  if (typeof type === 'string') {
    return `<${type}${attributes(props)}>${await renderServer(props.children)}</${type}>`;
  }
  if (isClientReference(type)) {
    for (const [name, value] of Object.entries(props)) {
      checkSerializable(value, `<${type.$$id}> ${name}`);
    }
    return `<client-component id="${type.$$id}"${attributes(props)}>${await renderServer(props.children)}</client-component>`;
  }
  if (typeof type === 'function') {
    return renderServer(await (type as (p: AnyProps) => React.ReactNode)(props));
  }
  if (typeof type === 'symbol') {
    // Fragment, Suspense, StrictMode and friends: only their children render.
    return renderServer(props.children);
  }
  const exotic = type as {
    $$typeof?: symbol;
    render?: (p: AnyProps, ref: unknown) => React.ReactNode;
    type?: React.ElementType;
    _payload?: unknown;
    _init?: (payload: unknown) => React.ElementType;
  };
  if (exotic.$$typeof === FORWARD_REF && exotic.render) {
    return renderServer(exotic.render(props, null));
  }
  if (exotic.$$typeof === MEMO && exotic.type) {
    return renderServer(React.createElement(exotic.type, props));
  }
  if (exotic.$$typeof === LAZY && exotic._init) {
    return renderServer(React.createElement(exotic._init(exotic._payload), props));
  }
  throw new Error(`Cannot render element type ${String(exotic.$$typeof)} on the server`);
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

  it('renders markdown, GitHub alerts included', async () => {
    const html = await renderServer(<MarkdownContent markdown={MARKDOWN} />);
    expect(html).toContain('Opening hours');
    expect(html).toContain('nine');
    expect(html).toContain('href="/map"');
    expect(html).toContain('Bring your ticket.');
    expect(html).toContain('>Note<');
    expect(html).toContain('>Warning<');
    expect(html).toContain('const open = 9;');
    expect(html).toContain('Monday');
  });

  it('renders translated alert titles from labels', async () => {
    const html = await renderServer(
      <MarkdownContent
        markdown={MARKDOWN}
        labels={{ callouts: { note: 'Merk', warning: 'Advarsel' } }}
      />,
    );
    expect(html).toContain('>Merk<');
    expect(html).toContain('>Advarsel<');
    expect(html).not.toContain('>Note<');
    expect(html).toContain('Bring your ticket.');
  });

  it('renders alerts as blockquotes with callouts={false}', async () => {
    const html = await renderServer(<MarkdownContent markdown={MARKDOWN} callouts={false} />);
    expect(html).toContain('[!NOTE]');
  });
});
