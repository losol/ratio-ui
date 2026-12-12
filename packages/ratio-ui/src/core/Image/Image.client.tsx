// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

'use client';

// The interactive half of an expandable `Image`: the button around the
// thumbnail. It gets the thumbnail already rendered, as `children`, and plain
// data; never the renderer, a function the server cannot hand to a client
// component.
//
// `Image` imports this module whether or not a picture is expandable, and a
// bundler such as Next.js ships what is imported, not what is rendered. So it
// stays small: a plain button, static classes, and the full-size view
// (`ImageViewer`, with Dialog and React Aria) loaded on demand.

import { lazy, type ReactNode, Suspense, useState } from 'react';
import { ZoomIn } from '../../icons';
import type { ImageExpandOptions, ImageLabels } from './Image';

const loadViewer = () => import('./ImageViewer.client');
const ImageViewer = lazy(loadViewer);

export interface ImageExpanderProps {
  /** The rendered thumbnail. */
  children: ReactNode;
  src: string;
  srcDark?: string;
  alt: string;
  width?: number;
  height?: number;
  options?: ImageExpandOptions;
  labels?: ImageLabels;
}

export function ImageExpander({
  children,
  src,
  srcDark,
  alt,
  width,
  height,
  options,
  labels,
}: Readonly<ImageExpanderProps>) {
  const [isOpen, setOpen] = useState(false);
  // Mounted from the first opening on, so the dialog can animate out.
  const [wanted, setWanted] = useState(false);

  const expand = labels?.expand ?? 'Enlarge image';
  const name = alt ? `${expand}: ${alt}` : expand;

  // A larger file has its own size; the thumbnail's size only fits `src`.
  // A larger file only has the dark version given with it.
  const full = options?.src
    ? { src: options.src, srcDark: options.srcDark, width: options.width, height: options.height }
    : {
        src,
        srcDark: options?.srcDark ?? srcDark,
        width: options?.width ?? width,
        height: options?.height ?? height,
      };

  return (
    <>
      <button
        type="button"
        aria-label={name}
        // Start the download when the reader is about to press.
        onPointerEnter={loadViewer}
        onFocus={loadViewer}
        onClick={(event) => {
          // Safari does not focus a pressed button; the dialog returns focus
          // to whatever had it when it opened.
          event.currentTarget.focus();
          setWanted(true);
          setOpen(true);
        }}
        // No gap under an inline picture inside the button.
        className="group relative block max-w-full cursor-zoom-in rounded border-0 bg-transparent p-0 [&_img]:block outline-hidden focus-visible:ring-2 focus-visible:ring-(--focus-ring) focus-visible:ring-offset-2"
      >
        {children}
        {/* The hint takes no space, so showing it moves nothing. It shows on
            hover and focus, and always where there is no hover (touch). */}
        <span
          aria-hidden="true"
          data-image-hint=""
          className="pointer-events-none absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-pill border border-border-2 bg-surface px-2 py-1 text-xs font-medium text-(--text) opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 [@media(hover:none)]:opacity-100"
        >
          <ZoomIn className="h-3.5 w-3.5" />
          {expand}
        </span>
      </button>

      {wanted && (
        <Suspense fallback={null}>
          <ImageViewer
            isOpen={isOpen}
            onClose={() => setOpen(false)}
            src={full.src}
            srcDark={full.srcDark}
            width={full.width}
            height={full.height}
            alt={alt}
            showOriginalLink={options?.showOriginalLink}
            labels={labels}
          />
        </Suspense>
      )}
    </>
  );
}
