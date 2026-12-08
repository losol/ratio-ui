#!/usr/bin/env node
// `@eventuras/ratio-ui-music/core` is the part a renderer without React or a
// DOM can use (ratio-ui-native, a server). Its files import nothing but each
// other: no React, no ratio-ui, no component of this package. Lint carries
// the same rule in biome.jsonc; this checks it at build time too.

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const pkgRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const coreDir = join(pkgRoot, 'src', 'core');

// Import-shaped lines only (static, re-export, dynamic).
const SPECIFIER = /(?:from\s+|import\s*\(\s*|^\s*import\s+)['"]([^'"]+)['"]/;

const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path);
    // Tests import their runner; they are not shipped.
    else if (/\.(ts|tsx)$/.test(name) && !/\.test\.tsx?$/.test(name)) files.push(path);
  }
})(coreDir);

const offences = [];
for (const file of files) {
  readFileSync(file, 'utf8')
    .split('\n')
    .forEach((line, i) => {
      // Doc-comment lines may show imports as examples.
      if (/^\s*(\*|\/\/|\/\*)/.test(line)) return;
      const specifier = line.match(SPECIFIER)?.[1];
      if (!specifier) return;
      const inside =
        specifier.startsWith('.') && resolve(dirname(file), specifier).startsWith(coreDir);
      if (!inside) offences.push(`${relative(pkgRoot, file)}:${i + 1}  ${line.trim()}`);
    });
}

if (offences.length > 0) {
  console.error('check-core-imports: src/core may only import its own files.\n');
  for (const offence of offences) console.error(`  ${offence}`);
  process.exit(1);
}
console.log(`check-core-imports: ${files.length} files in src/core import only each other`);
