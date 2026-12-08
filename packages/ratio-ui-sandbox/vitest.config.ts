import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    name: 'ratio-ui-sandbox',
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}', 'tests/**/*.test.{ts,tsx}'],
  },
});
