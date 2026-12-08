#!/usr/bin/env node
// Fails the build when package.json exports a file the build did not write.
// The stylesheet is the one to watch: Vite names it and writes it only when
// it has content, so a rename or an emptied `music.css` would otherwise ship
// an export that resolves to nothing.

import { existsSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const pkgRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const { exports } = JSON.parse(readFileSync(join(pkgRoot, 'package.json'), 'utf8'));

const targets = Object.entries(exports).flatMap(([subpath, target]) =>
  (typeof target === 'string' ? [target] : Object.values(target)).map((file) => ({
    subpath,
    file,
  })),
);
const missing = targets.filter(({ file }) => !existsSync(join(pkgRoot, file)));

if (missing.length > 0) {
  console.error('check-exports: package.json exports files that do not exist.\n');
  for (const { subpath, file } of missing) console.error(`  ${subpath}  →  ${file}`);
  process.exit(1);
}
console.log(`check-exports: all ${targets.length} export targets exist`);
