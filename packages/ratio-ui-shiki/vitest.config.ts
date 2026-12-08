import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    name: 'ratio-ui-shiki',
    environment: 'node',
    globals: true,
  },
});
