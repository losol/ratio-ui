// Fails when a test file in the repository is not collected by any Vitest
// project, so a test can't sit next to its component and silently never run.
//
// Type tests (`*.types.test.ts(x)`) hold no runtime tests; `tsc` checks them
// through each package's `typecheck` script, so they are left out here.

import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';

const root = process.cwd();

const tracked = execFileSync('git', ['ls-files', '*.test.ts', '*.test.tsx'], { encoding: 'utf8' })
  .split('\n')
  .filter((file) => file && !/\.types\.test\.tsx?$/.test(file));

const dir = mkdtempSync(join(tmpdir(), 'tests-collected-'));
const out = join(dir, 'list.json');
try {
  // Storybook tests come from stories, not test files, so that project is skipped.
  execFileSync(
    'pnpm',
    ['exec', 'vitest', 'list', '--filesOnly', `--json=${out}`, '--project', '!storybook'],
    { stdio: ['ignore', 'ignore', 'pipe'] },
  );
  const collected = new Set(
    JSON.parse(readFileSync(out, 'utf8')).map((entry) => relative(root, entry.file)),
  );
  const missing = tracked.filter((file) => !collected.has(file));
  if (missing.length > 0) {
    console.error('These test files are not collected by any Vitest project:\n');
    for (const file of missing) console.error(`  ${file}`);
    console.error(
      "\nAdd the package to `projects` in vitest.config.ts, or widen the package's `include`.",
    );
    process.exit(1);
  }
  console.log(`All ${tracked.length} test files are collected.`);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
