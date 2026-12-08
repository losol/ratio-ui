import { configDefaults, defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
    // Server component tests run in their own project, vitest.rsc.config.ts.
    exclude: [...configDefaults.exclude, '**/*.rsc.test.{ts,tsx}'],
  },
});
