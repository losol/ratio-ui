# @eventuras/ratio-ui-next

Next.js-specific wrappers for Ratio UI. Use this package alongside
`@eventuras/ratio-ui` when an app needs components that integrate with Next.js
routing or image optimization.

## Installation

```bash
pnpm add @eventuras/ratio-ui @eventuras/ratio-ui-next
```

Install the peer dependencies expected by the package:

```bash
pnpm add next react react-dom
```

## Usage

Import Ratio UI styles from the core package in your app root:

```tsx
import '@eventuras/ratio-ui/ratio-ui.css';
```

Then import the Next.js wrappers by subpath:

```tsx
import { Image } from '@eventuras/ratio-ui-next/Image';
import { Link } from '@eventuras/ratio-ui-next/Link';

export function Example() {
  return (
    <>
      <Image src="/photo.jpg" alt="Description" width={800} height={600} />
      <Link href="/about">About us</Link>
    </>
  );
}
```

`Image` takes every prop of ratio-ui's `Image` and draws the picture with
next/image. With `expandable`, the reader can open it full size; the full-size
view shows the file itself, not an optimised copy:

```tsx
<Image src="/ecg.png" alt="ECG, lead II" width={720} height={180} expandable />
```

The package also exports both components from its root entry:

```tsx
import { Image, Link } from '@eventuras/ratio-ui-next';
```

## Local Development

From the repository root:

```bash
pnpm --filter @eventuras/ratio-ui-next build
pnpm lint packages/ratio-ui-next
```

The package build is handled by the shared `@eventuras/vite-config` library
preset.
