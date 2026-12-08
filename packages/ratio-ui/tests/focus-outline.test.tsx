import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

// Tailwind v4's `outline-none` is `outline-style: none`. Forced-colors mode
// (Windows High Contrast) drops box-shadows, so a `focus-visible:ring-*` focus
// ring disappears there, and `outline-none` leaves nothing in its place.
// `outline-hidden` keeps a transparent outline that forced-colors mode paints.
// A bare `outline-none` is kept only beside a `focus-visible:outline-*` class:
// `outline-hidden` on an element that is not focused would draw a permanent
// outline in forced-colors mode.

const srcDir = join(__dirname, '..', 'src');

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.tsx?$/.test(entry.name) && !/\.(stories|test)\.tsx?$/.test(entry.name) ? [path] : [];
  });
}

function offendingLines(): string[] {
  const found: string[] = [];
  for (const file of sourceFiles(srcDir)) {
    readFileSync(file, 'utf8')
      .split('\n')
      .forEach((line, index) => {
        if (/^\s*(\*|\/\/)/.test(line)) return;
        const where = `${relative(srcDir, file)}:${index + 1}`;
        if (/[\w\]]:outline-none\b/.test(line)) found.push(`${where} (variant:outline-none)`);
        if (/(^|[\s'"`])outline-none\b/.test(line) && !/focus-visible:outline-/.test(line)) {
          found.push(`${where} (outline-none without a focus-visible outline)`);
        }
      });
  }
  return found;
}

describe('focus outlines in forced-colors mode', () => {
  it('pairs every outline-none with an outline that forced-colors mode can show', () => {
    expect(offendingLines()).toEqual([]);
  });
});
