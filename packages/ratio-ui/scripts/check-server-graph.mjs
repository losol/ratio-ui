// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

/**
 * Fails the build when a public entry cannot be used from a React Server
 * Component.
 *
 * A server component that imports an entry pulls in every module reachable
 * from it, up to the first `'use client'` module on each path: past that
 * point the bundler swaps the module for client references. Every module on
 * that server side must therefore be safe to evaluate and render on the
 * server. Two things break that, and both are invisible to typecheck, unit
 * tests and Storybook:
 *
 *   (a) Reading a value from a `'use client'` module. On the server the
 *       import is a client reference, not the value, so `buttonStyles.primary`
 *       reads `undefined` and the classes vanish without an error. Passing the
 *       import on untouched is fine: rendering it as a JSX element type,
 *       re-exporting it, or carrying it as a compound static
 *       (`Object.assign(Shell, { Item: TabItem })`).
 *   (b) Client-only code in a module without the directive: React hooks,
 *       `createContext`, a class component, or an import of
 *       `react-aria-components` (whose files import `client-only`). Next.js
 *       fails the build or the prerender.
 *   (c) An event handler created in a module without the directive
 *       (`onChange={(e) => …}`). It cannot cross to the client, so the
 *       prerender fails with "Event handlers cannot be passed to Client
 *       Component props". Move the element into a `.client.tsx` leaf.
 *
 * Not covered, because only a bundler sees it: a client root that finds its
 * compound parts by `child.type`. A server caller's children reach a client
 * component as lazy elements, so such checks belong in the directive-free
 * shell (see `core/Navbar/index.tsx`).
 *
 * `check-client-statics.mjs` covers the third member of this family (statics
 * attached inside a client module). Like it, this runs against `dist/` after a
 * build, because only the built output shows the directive and the imports
 * together.
 *
 * Usage: `node scripts/check-server-graph.mjs [distDir]` (default `dist/`).
 */

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { parseAst } from 'vite';

const pkgRoot = fileURLToPath(new URL('..', import.meta.url));
const DIST = resolve(process.argv[2] ?? resolve(pkgRoot, 'dist'));

/** `'use client'` as the first statement, allowing the emitted banner above it. */
const DIRECTIVE = /^(?:\s*\/\*[\s\S]*?\*\/\s*)?["']use client["']/;

/**
 * React APIs that only work in client components. `useId` is allowed on the
 * server. `Component` and `PureComponent` are undefined there, so a class
 * component fails with "Class extends value undefined".
 */
const CLIENT_ONLY_REACT = new Set([
  'Component',
  'PureComponent',
  'createContext',
  'useActionState',
  'useCallback',
  'useContext',
  'useDebugValue',
  'useDeferredValue',
  'useEffect',
  'useEffectEvent',
  'useImperativeHandle',
  'useInsertionEffect',
  'useLayoutEffect',
  'useMemo',
  'useOptimistic',
  'useReducer',
  'useRef',
  'useState',
  'useSyncExternalStore',
  'useTransition',
]);

/** Packages whose modules import `client-only`. */
const CLIENT_ONLY_PACKAGES = [
  /^react-aria-components(\/|$)/,
  /^react-aria(\/|$)/,
  /^@react-aria\//,
  /^@react-stately\//,
];

/** JSX runtime factories: their first argument is an element type. */
const JSX_FACTORIES = new Set(['jsx', 'jsxs', 'jsxDEV', 'createElement']);

/** Public entries, from the `exports` map (wildcards expanded against dist). */
function entries() {
  const pkg = JSON.parse(readFileSync(resolve(pkgRoot, 'package.json'), 'utf8'));
  const out = new Set();
  for (const target of Object.values(pkg.exports)) {
    const file = typeof target === 'string' ? target : target.import;
    if (!file?.endsWith('.js')) continue;
    const rel = file.replace(/^\.\/dist\//, '');
    if (!rel.includes('*')) {
      out.add(resolve(DIST, rel));
      continue;
    }
    // ./dist/core/*/index.js — one entry per folder.
    const [before, after] = rel.split('*');
    const base = resolve(DIST, before);
    if (!existsSync(base)) continue;
    for (const name of readdirSync(base).filter((n) => statSync(resolve(base, n)).isDirectory())) {
      const f = resolve(base, name + after);
      if (existsSync(f)) out.add(f);
    }
  }
  return [...out].sort();
}

const cache = new Map();
function load(file) {
  if (cache.has(file)) return cache.get(file);
  const src = readFileSync(file, 'utf8');
  const info = { file, src, client: DIRECTIVE.test(src), ast: parseAst(src) };
  cache.set(file, info);
  return info;
}

function resolveSpecifier(from, spec) {
  if (!spec.startsWith('.')) return null;
  const t = resolve(dirname(from), spec);
  if (existsSync(t) && statSync(t).isFile()) return t;
  if (existsSync(`${t}.js`)) return `${t}.js`;
  if (existsSync(resolve(t, 'index.js'))) return resolve(t, 'index.js');
  return null;
}

/** Calls `visit(node, parent)` for every node in the tree. */
function walk(node, visit, parent = null) {
  if (!node || typeof node.type !== 'string') return;
  visit(node, parent);
  for (const key of Object.keys(node)) {
    if (key === 'start' || key === 'end') continue;
    const v = node[key];
    if (Array.isArray(v)) for (const c of v) walk(c, visit, node);
    else if (v && typeof v.type === 'string') walk(v, visit, node);
  }
}

/** Whether a reference to a client import, seen under `parent`, only passes it along. */
function passesThrough(node, parent) {
  if (!parent) return false;
  switch (parent.type) {
    // jsx(Foo, props) — rendering it as an element type.
    case 'CallExpression': {
      const callee = parent.callee;
      const name =
        callee.type === 'Identifier'
          ? callee.name
          : callee.type === 'MemberExpression' && !callee.computed
            ? callee.property.name
            : null;
      return JSX_FACTORIES.has(name) && parent.arguments[0] === node;
    }
    // export { Foo } / export { Foo as Bar }
    case 'ExportSpecifier':
      return true;
    // child.type === NavbarRow — a reference is identical to itself, so a
    // directive-free shell can find client parts among its children.
    case 'BinaryExpression':
      return parent.operator === '===' || parent.operator === '!==';
    // Object.assign(Shell, { Item: TabItem }) — a compound static.
    case 'Property':
      return (
        parent.value === node &&
        !parent.computed &&
        /^[A-Z]/.test(parent.key.name ?? parent.key.value ?? '')
      );
    default:
      return false;
  }
}

function check(info) {
  const problems = [];
  const where = (node) => {
    const line = info.src.slice(0, node.start).split('\n').length;
    return `${relative(DIST, info.file)}:${line}`;
  };

  // Local bindings imported from `'use client'` modules.
  const clientBindings = new Map();
  for (const stmt of info.ast.body) {
    if (stmt.type !== 'ImportDeclaration') continue;
    const spec = stmt.source.value;
    if (CLIENT_ONLY_PACKAGES.some((re) => re.test(spec))) {
      problems.push(
        `${where(stmt)}  imports ${spec} without 'use client' (it imports "client-only")`,
      );
      continue;
    }
    if (spec === 'react') {
      for (const s of stmt.specifiers) {
        if (s.type === 'ImportSpecifier' && CLIENT_ONLY_REACT.has(s.imported.name)) {
          problems.push(`${where(s)}  imports ${s.imported.name} from react without 'use client'`);
        }
      }
      continue;
    }
    const target = resolveSpecifier(info.file, spec);
    if (!target || !load(target).client) continue;
    for (const s of stmt.specifiers) {
      const imported =
        s.type === 'ImportSpecifier'
          ? s.imported.name
          : s.type === 'ImportDefaultSpecifier'
            ? 'default'
            : '*';
      clientBindings.set(s.local.name, `${imported} from ${relative(DIST, target)}`);
    }
  }
  // export { x } from 'react-aria-components' re-exports
  for (const stmt of info.ast.body) {
    if (
      (stmt.type === 'ExportNamedDeclaration' || stmt.type === 'ExportAllDeclaration') &&
      stmt.source
    ) {
      if (CLIENT_ONLY_PACKAGES.some((re) => re.test(stmt.source.value))) {
        problems.push(
          `${where(stmt)}  re-exports ${stmt.source.value} without 'use client' (it imports "client-only")`,
        );
      }
    }
  }

  walk(info.ast, (node, parent) => {
    // React.useState(…), React.createContext(…) through a namespace/default import
    if (
      node.type === 'MemberExpression' &&
      !node.computed &&
      node.object.type === 'Identifier' &&
      /^(React|react|React\d*|import_react\d*)$/.test(node.object.name) &&
      CLIENT_ONLY_REACT.has(node.property.name)
    ) {
      problems.push(
        `${where(node)}  uses ${node.object.name}.${node.property.name} without 'use client'`,
      );
    }
    // jsx('input', { onChange: (e) => … }) — a handler created on the server
    // cannot be serialised, so the prerender fails.
    if (
      node.type === 'Property' &&
      /^on[A-Z]/.test(node.key.name ?? '') &&
      (node.value.type === 'ArrowFunctionExpression' || node.value.type === 'FunctionExpression')
    ) {
      problems.push(`${where(node)}  creates an ${node.key.name} handler without 'use client'`);
    }
    if (node.type !== 'Identifier' || !clientBindings.has(node.name)) return;
    if (
      !parent ||
      parent.type === 'ImportSpecifier' ||
      parent.type === 'ImportDefaultSpecifier' ||
      parent.type === 'ImportNamespaceSpecifier'
    )
      return;
    // Property keys and member names are not references.
    if (parent.type === 'MemberExpression' && parent.property === node && !parent.computed) return;
    if (
      parent.type === 'Property' &&
      parent.key === node &&
      !parent.computed &&
      parent.value !== node
    )
      return;
    if (passesThrough(node, parent)) return;
    problems.push(
      `${where(node)}  reads ${node.name} (${clientBindings.get(node.name)}) as a value; on the server it is a client reference`,
    );
  });
  return problems;
}

const failures = new Map();
for (const entry of entries()) {
  const seen = new Set();
  const stack = [entry];
  while (stack.length) {
    const file = stack.pop();
    if (seen.has(file)) continue;
    seen.add(file);
    const info = load(file);
    if (info.client) continue;
    if (!failures.has(file)) failures.set(file, { problems: check(info), entries: new Set() });
    if (failures.get(file).problems.length) failures.get(file).entries.add(relative(DIST, entry));
    for (const stmt of info.ast.body) {
      const spec = stmt.source?.value;
      if (typeof spec !== 'string') continue;
      const target = resolveSpecifier(file, spec);
      if (target) stack.push(target);
    }
  }
}

const bad = [...failures.values()].filter((f) => f.problems.length);
if (bad.length) {
  const count = bad.reduce((n, f) => n + f.problems.length, 0);
  console.error(
    `\n✖ ${count} server-graph problem(s) in ${bad.length} module(s) reachable from a Server Component:\n`,
  );
  for (const f of bad) {
    for (const p of f.problems) console.error(`    ${p}`);
    console.error(`      reached from: ${[...f.entries].join(', ')}\n`);
  }
  console.error(
    "  Mark the module 'use client', move the client part into a `.client.tsx` leaf,\n" +
      '  or move shared constants into a module without the directive (see core/Button/buttonStyles.ts).\n',
  );
  process.exit(1);
}

console.log('✓ every public entry is safe to import from a Server Component');
