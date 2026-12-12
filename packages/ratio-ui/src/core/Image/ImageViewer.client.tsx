// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

'use client';

// The full-size view of an expandable `Image`. `ImageExpander` loads this
// module only when a reader is about to open a picture, so a page with
// pictures does not download the dialog until it is needed.

import { useState } from 'react';
import { ArrowUpRight } from '../../icons';
import { Dialog } from '../../layout/Dialog';
import { cn } from '../../utils/cn';
import { Button } from '../Button';
import type { ImageExpandOptions, ImageLabels } from './Image';

export interface ImageViewerProps {
  isOpen: boolean;
  onClose: () => void;
  /** The file to show, with its intrinsic size when known. */
  src: string;
  /** The file to show instead while the theme is dark. */
  srcDark?: string;
  width?: number;
  height?: number;
  alt: string;
  showOriginalLink?: ImageExpandOptions['showOriginalLink'];
  labels?: ImageLabels;
}

export default function ImageViewer({
  isOpen,
  onClose,
  src,
  srcDark,
  width,
  height,
  alt,
  showOriginalLink,
  labels,
}: Readonly<ImageViewerProps>) {
  // Every opening starts fitted to the screen.
  const [actualSize, setActualSize] = useState(false);
  const [wasOpen, setWasOpen] = useState(isOpen);
  if (isOpen !== wasOpen) {
    setWasOpen(isOpen);
    if (isOpen) setActualSize(false);
  }

  const expand = labels?.expand ?? 'Enlarge image';

  // One file, or a light and a dark one with CSS hiding the other theme's.
  const files = srcDark
    ? [
        { src, theme: 'light', hide: 'dark:hidden!' },
        { src: srcDark, theme: 'dark', hide: 'not-dark:hidden!' },
      ]
    : [{ src, theme: undefined, hide: undefined }];

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      size="full"
      labels={{ close: labels?.close ?? 'Close image' }}
    >
      <Dialog.Header>
        <Dialog.Heading>{alt || expand}</Dialog.Heading>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1">
          <Button variant="outline" size="sm" onPress={() => setActualSize((value) => !value)}>
            {actualSize
              ? (labels?.fitToScreen ?? 'Fit to screen')
              : (labels?.actualSize ?? 'Actual size')}
          </Button>
          {showOriginalLink !== false &&
            files.map((file) => (
              <a
                key={file.src}
                href={file.src}
                target="_blank"
                rel="noopener noreferrer"
                data-image-theme={file.theme}
                className={cn(
                  'inline-flex items-center gap-1 text-sm text-(--text) underline underline-offset-2',
                  file.hide,
                )}
              >
                {labels?.openOriginal ?? 'Open the image in a new tab'}
                <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
              </a>
            ))}
        </div>
      </Dialog.Header>
      {/* The stage: a light neutral in every theme, so a transparent PNG
          stays readable. Fitted, the picture fills it with `object-contain`;
          at actual size it keeps the file's pixels and the stage pans both
          ways, by pointer, touch or arrow keys (it takes focus then). No
          `touch-action`, so pinch zoom works on a phone. */}
      <Dialog.Content
        className={cn(
          'flex bg-(--image-stage-bg) p-0 md:p-0 overflow-hidden',
          // A dark version is drawn for a dark page: no light stage behind it.
          srcDark && 'dark:bg-transparent',
        )}
      >
        <div
          data-image-stage=""
          // Focusable only when it scrolls, so a keyboard can pan it.
          tabIndex={actualSize ? 0 : undefined}
          role="group"
          aria-label={alt || expand}
          className={cn(
            'flex min-h-0 min-w-0 flex-1 outline-hidden',
            'focus-visible:ring-2 focus-visible:ring-(--focus-ring) focus-visible:ring-inset',
            actualSize ? 'overflow-auto' : 'overflow-hidden',
          )}
        >
          {/* A plain <img> with the file itself: a renderer such as
              next/image would scale or optimise it. */}
          {files.map((file) => (
            <img
              key={file.src}
              src={file.src}
              alt={alt}
              width={width}
              height={height}
              decoding="async"
              // Lazy, so the browser skips the file the theme hides.
              loading={srcDark ? 'lazy' : undefined}
              data-image-view={actualSize ? 'actual' : 'fit'}
              data-image-theme={file.theme}
              className={cn(
                actualSize
                  ? 'm-auto block h-auto w-auto max-h-none max-w-none'
                  : 'block h-full w-full object-contain',
                file.hide,
              )}
            />
          ))}
        </div>
      </Dialog.Content>
    </Dialog>
  );
}
