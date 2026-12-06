import { defineReactLibConfig } from '@eventuras/vite-config/react-lib';

const banner =
  '/*! @eventuras/ratio-ui-music · presentational music controls for ratio-ui · ' +
  'https://github.com/losol/ratio-ui · (c) 2026 Losol AS · MPL-2.0 */';

// `src/index.ts` imports `music.css`, and Vite's library build gathers every
// stylesheet into one file named after the package: `dist/ratio-ui-music.css`,
// which package.json exports as `./music.css`.
export default defineReactLibConfig({
  entry: 'src/**/index.{ts,tsx}',
  preserveUseClientDirectives: true,
  // ratio-ui is a peer: the app owns the one copy its components share.
  external: ['@eventuras/ratio-ui', /^@eventuras\/ratio-ui\//],
  viteConfig: {
    build: {
      rollupOptions: {
        output: {
          banner,
        },
      },
    },
  },
});
