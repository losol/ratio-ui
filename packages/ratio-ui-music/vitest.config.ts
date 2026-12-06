import { defineConfig } from 'vitest/config';

// Node by default: `/core` is pure maths, and running without a `window` is
// what proves it, and a server render of a component, safe on a server. A
// test that needs a DOM asks for it with `// @vitest-environment jsdom`.
export default defineConfig({
  test: {
    name: 'ratio-ui-music',
    environment: 'node',
    include: ['src/**/*.test.{ts,tsx}'],
  },
});
