// Image.stories.tsx
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, screen, userEvent, waitFor, within } from 'storybook/test';
import { Image, type ImageProps, type ImageRendererProps } from './Image';

// ✅ Basic meta
const meta: Meta<ImageProps> = {
  title: 'Core/Image',
  component: Image,
  args: {
    // Default demo image
    src: 'https://picsum.photos/seed/mountains/800/500',
    alt: 'Demo image',
  },
  argTypes: {
    as: { control: 'inline-radio', options: ['img', 'figure'] },
  },
};
export default meta;

type Story = StoryObj<ImageProps>;

// ————————————————————————————————————————————————————————————————
// Default <img> (no figure)
// ————————————————————————————————————————————————————————————————
export const DefaultImg: Story = {
  args: {
    imgClassName: 'h-auto max-w-full rounded-2xl shadow',
  },
};

// ————————————————————————————————————————————————————————————————
// Auto-figure when caption is present
// ————————————————————————————————————————————————————————————————
export const WithCaption: Story = {
  args: {
    caption: 'A calm view over the valley at dusk.',
    wrapperClassName: 'max-w-xl py-6',
    figCaptionClassName: 'mt-2 text-sm text-center text-(--text-muted)',
    imgClassName: 'h-auto w-full rounded-xl',
  },
};

// ————————————————————————————————————————————————————————————————
// Force figure without caption
// ————————————————————————————————————————————————————————————————
export const ForceFigureNoCaption: Story = {
  args: {
    as: 'figure',
    wrapperClassName: 'max-w-lg py-8',
    imgClassName: 'h-auto w-full rounded-md ring-1 ring-black/10',
  },
};

// ————————————————————————————————————————————————————————————————
// Forward intrinsic width/height to renderer
// ————————————————————————————————————————————————————————————————
export const WithDimensions: Story = {
  args: {
    width: 640,
    height: 360,
    imgClassName: 'h-auto rounded-lg border',
  },
};

// ————————————————————————————————————————————————————————————————
// Responsive utility classes on wrapper + image
// ————————————————————————————————————————————————————————————————
export const ResponsiveClasses: Story = {
  args: {
    wrapperClassName: 'mx-auto max-w-[480px] sm:max-w-[640px] md:max-w-[768px] py-6',
    imgClassName: 'h-auto w-full rounded-2xl',
    caption: 'Responsive wrapper width (Tailwind utilities).',
  },
};

// ————————————————————————————————————————————————————————————————
// Custom renderer example (e.g. Next.js <Image/> shim)
// ————————————————————————————————————————————————————————————————
const MockNextImage = (p: ImageRendererProps) => {
  // Pretend to be next/image
  // (keeps the same prop surface as ImageRendererProps)
  return (
    // Use native img underneath for Storybook
    <img
      // Map through common props
      alt={p.alt as string}
      width={p.width as number | undefined}
      height={p.height as number | undefined}
      className={p.className as string | undefined}
      loading="eager"
      decoding="async"
      // Pass-through any extra props
      {...p}
    />
  );
};

export const WithCustomRenderer: Story = {
  args: {
    renderer: MockNextImage,
    rendererProps: { sizes: '(min-width: 768px) 640px, 100vw', priority: true },
    width: 800,
    height: 500,
    imgClassName: 'h-auto w-full rounded-xl',
    caption: 'Rendered with a custom renderer (Mock NextImage).',
  },
};

// ————————————————————————————————————————————————————————————————
// Expandable
// ————————————————————————————————————————————————————————————————

/**
 * A synthetic ECG strip as an SVG: a pink grid (1 mm = `step` px, a bold line
 * every 5 mm) and a trace, on a transparent ground. Fine enough that it needs
 * enlarging, and transparent, so the stage behind it must stay light.
 */
function ecgStrip(width: number, height: number): string {
  const step = Math.max(4, Math.round(height / 60));
  const lines: string[] = [];
  for (let x = 0; x <= width; x += step) {
    const bold = (x / step) % 5 === 0;
    lines.push(
      `<line x1="${x}" y1="0" x2="${x}" y2="${height}" stroke="#e8a0a8" stroke-width="${bold ? 1.2 : 0.4}"/>`,
    );
  }
  for (let y = 0; y <= height; y += step) {
    const bold = (y / step) % 5 === 0;
    lines.push(
      `<line x1="0" y1="${y}" x2="${width}" y2="${y}" stroke="#e8a0a8" stroke-width="${bold ? 1.2 : 0.4}"/>`,
    );
  }
  // One beat: flat, P wave, QRS spike, T wave, flat. Repeated across the strip.
  const mid = height / 2;
  const beat = step * 40;
  const points: string[] = [];
  for (let x0 = 0; x0 < width; x0 += beat) {
    const u = beat / 40;
    points.push(
      `${x0},${mid}`,
      `${x0 + 6 * u},${mid}`,
      `${x0 + 8 * u},${mid - 3 * u}`,
      `${x0 + 10 * u},${mid}`,
      `${x0 + 13 * u},${mid}`,
      `${x0 + 14 * u},${mid + 2 * u}`,
      `${x0 + 15.5 * u},${mid - 18 * u}`,
      `${x0 + 17 * u},${mid + 5 * u}`,
      `${x0 + 18 * u},${mid}`,
      `${x0 + 22 * u},${mid}`,
      `${x0 + 25 * u},${mid - 5 * u}`,
      `${x0 + 28 * u},${mid}`,
      `${x0 + 40 * u},${mid}`,
    );
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${lines.join('')}<polyline fill="none" stroke="#111" stroke-width="${Math.max(1.5, step / 4)}" stroke-linejoin="round" points="${points.join(' ')}"/></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const ecgSmall = ecgStrip(720, 180);
const ecgWide = ecgStrip(3000, 600);

/**
 * `expandable` makes the picture a button that opens it as large as the
 * screen allows. A hint shows on hover and focus, and always on touch. The
 * button is named by the hint and the `alt` text.
 */
export const Expandable: Story = {
  args: {
    src: ecgSmall,
    alt: 'ECG, lead II',
    width: 720,
    height: 180,
    expandable: true,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: 'Enlarge image: ECG, lead II' });

    await userEvent.click(button);
    const dialog = await screen.findByRole('dialog', { name: 'ECG, lead II' });
    const view = within(dialog).getByRole('img', { name: 'ECG, lead II' });
    await expect(view).toHaveAttribute('data-image-view', 'fit');
    await expect(view).toHaveClass('object-contain');
    await expect(
      within(dialog).getByRole('link', { name: 'Open the image in a new tab' }),
    ).toHaveAttribute('target', '_blank');

    // Actual size, and back.
    await userEvent.click(within(dialog).getByRole('button', { name: 'Actual size' }));
    await expect(view).toHaveAttribute('data-image-view', 'actual');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Fit to screen' }));
    await expect(view).toHaveAttribute('data-image-view', 'fit');

    // Escape closes it, and focus goes back to the picture's button.
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await expect(button).toHaveFocus();
  },
};

/**
 * With a caption the button wraps only the picture: the caption stays
 * outside it and is not part of its name.
 */
export const ExpandableWithCaption: Story = {
  args: {
    src: ecgSmall,
    alt: 'ECG, lead II',
    width: 720,
    height: 180,
    expandable: true,
    caption: 'Case 3: a 64-year-old with palpitations. What is the rhythm?',
    wrapperClassName: 'max-w-xl py-6',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: 'Enlarge image: ECG, lead II' });
    const caption = canvasElement.querySelector('figcaption');
    await expect(caption).not.toBeNull();
    await expect(button.contains(caption)).toBe(false);
  },
};

/**
 * `expandable.src` shows a larger file when expanded, here the same strip at
 * 3000×600 behind a 720×180 thumbnail. `showOriginalLink: false` leaves out
 * the link to the file, and `labels` translates the text.
 */
export const ExpandableLargerFile: Story = {
  args: {
    src: ecgSmall,
    alt: 'EKG, avledning II',
    width: 720,
    height: 180,
    expandable: { src: ecgWide, width: 3000, height: 600, showOriginalLink: false },
    labels: {
      expand: 'Forstørr bildet',
      close: 'Lukk bildet',
      actualSize: 'Faktisk størrelse',
      fitToScreen: 'Tilpass skjermen',
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole('button', { name: 'Forstørr bildet: EKG, avledning II' }),
    );
    const dialog = await screen.findByRole('dialog', { name: 'EKG, avledning II' });
    await expect(within(dialog).getByRole('img')).toHaveAttribute('src', ecgWide);
    await expect(within(dialog).queryByRole('link')).toBeNull();
    await expect(within(dialog).getByRole('button', { name: 'Lukk bildet' })).toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole('button', { name: 'Lukk bildet' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  },
};

/**
 * A wide picture, 3000×600. Fitted, the whole strip shows. At actual size it
 * keeps its own pixels and the stage pans both ways; the page itself does not
 * scroll sideways.
 */
export const ExpandableWide: Story = {
  args: {
    src: ecgWide,
    alt: 'Rhythm strip, 30 seconds',
    width: 3000,
    height: 600,
    imgClassName: 'h-auto w-full rounded',
    expandable: true,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole('button', { name: 'Enlarge image: Rhythm strip, 30 seconds' }),
    );
    const dialog = await screen.findByRole('dialog');
    const view = within(dialog).getByRole('img') as HTMLImageElement;
    const stage = view.parentElement as HTMLElement;
    await expect(view.offsetWidth).toBeLessThanOrEqual(stage.clientWidth);

    await userEvent.click(within(dialog).getByRole('button', { name: 'Actual size' }));
    // The file's own width, in a stage that scrolls sideways.
    await expect(view.offsetWidth).toBe(3000);
    await expect(stage.scrollWidth).toBeGreaterThan(stage.clientWidth);
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
    await userEvent.keyboard('{Escape}');
  },
};

/** Without `alt`, the button and the view are named by the hint alone. */
export const ExpandableWithoutAlt: Story = {
  args: {
    src: ecgSmall,
    alt: '',
    width: 720,
    height: 180,
    expandable: true,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Enlarge image' }));
    await expect(await screen.findByRole('dialog', { name: 'Enlarge image' })).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
  },
};

// ————————————————————————————————————————————————————————————————
// Surface: what shows through a transparent picture
// ————————————————————————————————————————————————————————————————
// The ECG has no background of its own. On the page (left) its dark lines
// vanish in a dark theme; `surface="light"` (right) gives it a light neutral
// in every theme, as the expanded view does.
export const Surface: Story = {
  render: () => (
    <div className="flex flex-wrap gap-6">
      <Image src={ecgSmall} alt="ECG on the page" width={360} height={90} caption="transparent" />
      <Image
        src={ecgSmall}
        alt="ECG on a light surface"
        width={360}
        height={90}
        caption='surface="light"'
        surface="light"
        expandable
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = canvas.getByRole('img', { name: 'ECG on the page' });
    const light = canvas.getByRole('img', { name: 'ECG on a light surface' });
    await expect(getComputedStyle(page).backgroundColor).toBe('rgba(0, 0, 0, 0)');
    await expect(getComputedStyle(light).backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
  },
};

// ————————————————————————————————————————————————————————————————
// Dark version: a diagram drawn twice, for a light and a dark page
// ————————————————————————————————————————————————————————————————
const flowDiagram = (ink: string) => {
  const box = (x: number, label: string) =>
    `<rect x="${x}" y="40" width="150" height="70" rx="10" fill="none" stroke="${ink}" stroke-width="3"/>` +
    `<text x="${x + 75}" y="82" font-family="sans-serif" font-size="20" text-anchor="middle" fill="${ink}">${label}</text>`;
  const arrow = (x: number) =>
    `<path d="M${x} 75 h50 m-12 -8 l12 8 l-12 8" fill="none" stroke="${ink}" stroke-width="3"/>`;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="660" height="150" viewBox="0 0 660 150">` +
    box(10, 'Symptom') +
    arrow(170) +
    box(240, 'ECG') +
    arrow(400) +
    box(470, 'Diagnosis') +
    `</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
};
const diagramLight = flowDiagram('#1f2933');
const diagramDark = flowDiagram('#e4e7eb');

// Switches every theme scope on the page: the root, and the story's wrapper.
const setScheme = (scheme: 'light' | 'dark') => {
  for (const scope of document.querySelectorAll('[data-theme]')) {
    scope.setAttribute('data-theme', scheme);
    scope.removeAttribute('data-color-scheme');
  }
};

export const DarkVersion: Story = {
  args: {
    src: diagramLight,
    srcDark: diagramDark,
    alt: 'From symptom to ECG to diagnosis',
    width: 660,
    height: 150,
    caption: 'One diagram, drawn for a light and a dark page',
    expandable: true,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // Which versions the page shows: 'light', 'dark' or both.
    const shown = () =>
      [...canvasElement.querySelectorAll('img')]
        .filter((img) => getComputedStyle(img).display !== 'none')
        .map((img) => (img.getAttribute('src') === diagramDark ? 'dark' : 'light'));

    try {
      setScheme('dark');
      await waitFor(() => expect(shown()).toEqual(['dark']));
      setScheme('light');
      await waitFor(() => expect(shown()).toEqual(['light']));

      // The expanded view swaps the same way, and drops the light stage.
      setScheme('dark');
      await userEvent.click(canvas.getByRole('button', { name: /^Enlarge image/ }));
      const dialog = await screen.findByRole('dialog', {
        name: 'From symptom to ECG to diagnosis',
      });
      const view = within(dialog).getByRole('img', { name: 'From symptom to ECG to diagnosis' });
      await expect(view).toHaveAttribute('src', diagramDark);
      await expect(within(dialog).getByRole('link')).toHaveAttribute('href', diagramDark);
      const stage = dialog.querySelector('[data-image-stage]')?.parentElement as HTMLElement;
      await expect(getComputedStyle(stage).backgroundColor).toBe('rgba(0, 0, 0, 0)');
      await userEvent.keyboard('{Escape}');
      await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    } finally {
      setScheme('dark');
    }
  },
};
