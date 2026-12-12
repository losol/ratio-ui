# Image

A picture, optionally in a `figure` with a caption. `Image` renders in a
server component. A renderer such as next/image can draw the picture; with
`@eventuras/ratio-ui-next`, import its `Image`, which sets one.

```tsx
import { Image } from '@eventuras/ratio-ui/core/Image';

<Image src="/boat.jpg" alt="A boat at the quay" width={800} height={600} />
<Image src="/boat.jpg" alt="A boat at the quay" caption="Bergen, 1932" />
```

## Props

| Prop | Use |
| --- | --- |
| `src`, `alt`, `width`, `height` | The picture. `width` and `height` reserve its space. |
| `caption` | Wraps the picture in a `figure` with this `figcaption`. |
| `as` | `'figure'` wraps it in a `figure` without a caption. |
| `loading` | `lazy` (default) or `eager`. |
| `renderer`, `rendererProps` | A component that draws the picture, and extra props for it, such as `sizes`. |
| `imgClassName`, `figureClassName`, `wrapperClassName`, `figCaptionClassName` | Classes for each part. |
| `srcDark` | A version of the picture for a dark theme. `@beta` |
| `surface` | What shows through transparent parts: `transparent` (default) or `light`. |
| `expandable` | Lets the reader open the picture full size. `@beta` |
| `labels` | Built-in text for `expandable`. Each entry falls back to English. |

## Transparent pictures

A picture with no background of its own shows the page through it. Dark lines
on no background, as in many ECG strips and diagrams, vanish on a dark page.
`surface="light"` puts a light neutral behind the picture in every theme, the
same `--image-stage-bg` as the expanded view:

```tsx
<Image src="/ecg.png" alt="ECG, lead II" width={720} height={180} surface="light" />
```

An `imgClassName` with a background of its own wins over the surface.

## A version for dark themes

A diagram drawn with dark lines for a light page can come with a second file
drawn with light lines. `srcDark` shows it instead of `src` while the theme is
dark:

```tsx
<Image src="/flow.svg" srcDark="/flow-dark.svg" alt="From symptom to diagnosis" width={660} height={150} />
```

- The swap is CSS, with no JavaScript. It follows ratio-ui's dark themes
  (`data-theme="dark"`, or `data-color-scheme="dark"` for a named theme), not
  the operating system on its own, so it agrees with the rest of the page.
- Both files are rendered and one is hidden. A lazy picture (the default)
  fetches only the one shown; an eager one, or next/image's `priority`,
  fetches both.
- Both take the same `alt`, `width` and `height`.
- `surface="light"` applies to `src` only. The dark version is drawn for a
  dark page and keeps it.
- With `expandable`, the view swaps the same way, and drops its light stage
  behind the dark version. A larger `expandable.src` has its own
  `expandable.srcDark`; without one, the view shows the larger light file in
  both themes.

## Expandable pictures

`expandable` turns the picture into a button that opens it in a full-size
`Dialog`. Use it for a picture too fine to read in the text column, such as an
ECG strip, an X-ray or a map.

```tsx
<Image src="/ecg.png" alt="ECG, lead II" width={720} height={180} expandable />

<Image
  src="/xray-small.jpg"
  alt="Chest X-ray"
  caption="Day 2"
  expandable={{ src: '/xray.jpg', width: 3000, height: 2400, showOriginalLink: false }}
  labels={{ expand: 'Forstørr bildet', close: 'Lukk bildet' }}
/>
```

- The button is named `Enlarge image: <alt>`, or `Enlarge image` without alt
  text. A hint with the same text shows on hover and keyboard focus, and
  always on touch screens. The caption stays outside the button.
- The view opens fitted to the screen. **Actual size** shows the file's own
  pixels and pans both ways; **Fit to screen** goes back. Pinch zoom works on
  a phone.
- The view is a plain `<img>` with the file itself (`expandable.src`, else
  `src`), not the renderer, so nothing scales or recompresses it. A link
  opens the file in a new tab unless `showOriginalLink` is `false`.
- Escape, the close button and the backdrop close the view, and focus returns
  to the picture.

| `labels` entry | Default |
| --- | --- |
| `expand` | `Enlarge image` |
| `close` | `Close image` |
| `openOriginal` | `Open the image in a new tab` |
| `actualSize` | `Actual size` |
| `fitToScreen` | `Fit to screen` |

### Server and client

`Image` has no `'use client'`. It renders the thumbnail with the renderer and
hands it, already rendered, to the small client button `ImageExpander`, with
plain data; the renderer never crosses to the client. The dialog lives in a
separate module, loaded when the reader is about to open a picture, so pages
download it only when it is used. Without `expandable`, `Image` renders the
same markup as before.
