import type { Preview } from '@storybook/react-vite';
import { themes } from 'storybook/theming';
import { ModeDecorator } from './modeDecorator';

// The design system's full stylesheet (tokens + Tailwind utilities). Tailwind's
// `@source` globs in components.css are relative to that file, so each package's
// own CSS scans its own `src`. Add a package's CSS entry here if it ships one.
import '../packages/ratio-ui/src/ratio-ui.css';
// Named themes are opt-in imports; Storybook loads them all for the theme switcher.
import '../packages/ratio-ui/src/themes/bureau.css';
import '../packages/ratio-ui/src/themes/bureau-fonts.css';
import '../packages/ratio-ui/src/themes/ink.css';
import '../packages/ratio-ui/src/themes/tabula.css';
import '../packages/ratio-ui/src/themes/tabula-fonts.css';
// ratio-ui-music's plain CSS: its tokens, and each component's styles.
import '../packages/ratio-ui-music/src/music.css';

const preview: Preview = {
  parameters: {
    docs: {
      theme: themes.dark,
    },
    a11y: {
      // Every story fails its test on an a11y violation. A story with a known
      // violation sets `parameters: { a11y: { test: 'todo' } }` next to a
      // `TODO(a11y)` comment naming the rule, until the violation is fixed.
      test: 'error',
    },
    layout: 'fullscreen', // Use fullscreen layout to show body background
  },
  decorators: [ModeDecorator],
};

export default preview;
