import { defineConfig } from 'vitest/config';

// `/core` is pure maths, so its tests run in plain node: no `window`, which is
// also what proves the subpath is safe to import on a server.
export default defineConfig({
  test: {
    name: 'ratio-ui-music',
    environment: 'node',
    include: ['src/**/*.test.{ts,tsx}'],
  },
});
