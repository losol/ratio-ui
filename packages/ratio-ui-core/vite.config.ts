import { defineVanillaLibConfig } from '@eventuras/vite-config/vanilla-lib';

// One entry per public subpath: `.`, `./chat`, `./badges`, `./fx`, `./charts`, `./posters`, `./sms` and `./themes/<name>`.
export default defineVanillaLibConfig({
  entry: {
    index: 'src/index.ts',
    'chat/index': 'src/chat/index.ts',
    'badges/index': 'src/badges/index.ts',
    'fx/index': 'src/fx/index.ts',
    'charts/index': 'src/charts/index.ts',
    'posters/index': 'src/posters/index.ts',
    'sms/index': 'src/sms/index.ts',
    'themes/bureau': 'src/themes/bureau.ts',
    'themes/tabula': 'src/themes/tabula.ts',
  },
});
