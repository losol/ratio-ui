import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    name: 'ratio-ui',
    environment: 'jsdom',
    // Tests sit next to the component in `src`; `tests/` holds the ones that
    // cover many components. Type tests have no runtime: `tsc` checks them.
    include: ['src/**/*.test.{ts,tsx}', 'tests/**/*.test.{ts,tsx}'],
    exclude: ['**/node_modules/**', '**/dist/**', '**/*.types.test.{ts,tsx}'],
  },
});
