#!/usr/bin/env node
// Every custom property ratio-ui reads must be defined somewhere, or carry a
// fallback. `var(--space-md)` with no `--space-md` anywhere is invalid at
// computed-value time: the declaration silently falls back to the property's
// initial value (an `h3` lost its top margin this way).
//
// Reads:       `var(--x)` in CSS and TS/TSX, and Tailwind's `x-(--x)` /
//              `x-(type:--x)` forms in TS/TSX. A reference with a fallback,
//              `var(--x, …)` or `x-(--x,…)`, is fine.
// Definitions: `--x:` declarations in src CSS (`@theme` blocks, component
//              tokens, theme files), `@property --x`, inline style keys
//              (`'--x': …`) and Tailwind arbitrary properties (`[--x:…]`) in
//              TS/TSX, and Tailwind's own default theme.
//
// Usage: node scripts/check-token-refs.mjs [dir …]   (defaults to src)

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, dirname, relative } from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const pkgRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const scanDirs = process.argv.slice(2);
if (scanDirs.length === 0) scanDirs.push(join(pkgRoot, 'src'));

// Properties that are read without a fallback on purpose, because something
// outside ratio-ui's source sets them. Each needs a reason.
const ALLOWED = new Map([
  // Set inline by React Aria on a Popover to the width of its trigger.
  ['--trigger-width', 'set at runtime by react-aria-components'],
]);

// Tailwind's internal variables (`--tw-ring-color` …) are managed by Tailwind.
const isTailwindInternal = (name) => name.startsWith('--tw-');

const defined = new Set();
const require = createRequire(join(pkgRoot, 'package.json'));
const twTheme = readFileSync(require.resolve('tailwindcss/theme.css'), 'utf8');
for (const m of twTheme.matchAll(/(--[a-zA-Z0-9-]+)\s*:/g)) defined.add(m[1]);

const files = [];
for (const dir of [join(pkgRoot, 'src'), ...scanDirs]) {
  (function walk(d) {
    for (const entry of readdirSync(d)) {
      if (['node_modules', 'dist', '.turbo'].includes(entry)) continue;
      const p = join(d, entry);
      if (statSync(p).isDirectory()) walk(p);
      else if (/\.(tsx?|css)$/.test(entry) && !files.includes(p)) files.push(p);
    }
  })(dir);
}

// Blank out comments but keep line numbers.
const blank = (s) => s.replace(/[^\n]/g, ' ');
const stripComments = (text, isCss) => {
  let out = text.replace(/\/\*[\s\S]*?\*\//g, blank);
  if (!isCss)
    out = out.replace(/(^|[^:'"`\\])\/\/.*$/gm, (m, pre) => pre + blank(m.slice(pre.length)));
  return out;
};

const scanned = files.map((file) => {
  const isCss = file.endsWith('.css');
  return { file, isCss, text: stripComments(readFileSync(file, 'utf8'), isCss) };
});

// Definitions are collected from all of src, whatever subset is being checked.
for (const { isCss, text } of scanned) {
  if (isCss) {
    for (const m of text.matchAll(/(?:^|[\s;{(])(--[a-zA-Z0-9-]+)\s*:/g)) defined.add(m[1]);
    for (const m of text.matchAll(/@property\s+(--[a-zA-Z0-9-]+)/g)) defined.add(m[1]);
  } else {
    for (const m of text.matchAll(/['"`](--[a-zA-Z0-9-]+)['"`]\s*(?:as\s+[^\]:]+)?\]?\s*:/g))
      defined.add(m[1]);
    for (const m of text.matchAll(/\[(--[a-zA-Z0-9-]+):/g)) defined.add(m[1]);
    for (const m of text.matchAll(/setProperty\(\s*['"`](--[a-zA-Z0-9-]+)['"`]/g))
      defined.add(m[1]);
  }
}

const inScope = (file) => scanDirs.some((d) => !relative(d, file).startsWith('..'));

let violations = 0;
for (const { file, isCss, text } of scanned) {
  if (!inScope(file)) continue;
  text.split('\n').forEach((line, i) => {
    const refs = [];
    // `var(--x)` closed right after the name: no fallback.
    for (const m of line.matchAll(/var\(\s*(--[a-zA-Z0-9-]+)\s*\)/g)) refs.push(m[1]);
    if (!isCss) {
      // Tailwind v4 shorthand: `bg-(--x)`, `text-(length:--x)`.
      for (const m of line.matchAll(/[a-z0-9\]]-\((?:[a-z-]+:)?(--[a-zA-Z0-9-]+)\)/g))
        refs.push(m[1]);
    }
    for (const name of refs) {
      if (defined.has(name) || ALLOWED.has(name) || isTailwindInternal(name)) continue;
      violations++;
      console.error(
        `${relative(process.cwd(), file)}:${i + 1}  ${name} is not defined and has no fallback`,
      );
    }
  });
}

if (violations) {
  console.error(
    `\ncheck-token-refs: ${violations} reference(s) to undefined custom properties. ` +
      'Fix the name, add a fallback, or (for properties set by consumers or at runtime) ' +
      'add it to ALLOWED in scripts/check-token-refs.mjs with a reason.',
  );
  process.exit(1);
} else console.log('check-token-refs: ok');
