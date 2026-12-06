import { config as reactLibraryConfig } from '@eventuras/eslint-config/react-library';

export default [
  ...reactLibraryConfig,
  {
    // Build scripts run in node.
    files: ['scripts/**'],
    languageOptions: { globals: { console: 'readonly', process: 'readonly' } },
  },
  {
    // `/core` is the part a renderer without React or a DOM can use: maths
    // and types only. `scripts/check-core-imports.mjs` fails the build on a
    // stricter form of the same rule, since repo lint is warn-only.
    files: ['src/core/**'],
    ignores: ['**/*.test.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['react', 'react/**', 'react-dom', 'react-dom/**', 'react-native', 'react-native/**', '@eventuras/**'],
              message: '@eventuras/ratio-ui-music/core holds maths and types only, with no React and no DOM.',
            },
          ],
        },
      ],
    },
  },
];
