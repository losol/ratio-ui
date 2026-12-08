// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import type React from 'react';
import { previewLabel, type ChatLinkPreview } from '@eventuras/ratio-ui-core/chat';
import { cn } from '../utils/cn';

// The preview's shape and its rules (the host label, when a card is worth
// showing) come from ratio-ui-core, shared with the native renderer.
export type { ChatLinkPreview };

type ChatLinkPreviewCardProps = {
  preview: ChatLinkPreview;
  /** Screen-reader note on the link. */
  opensInNewTab: string;
  className?: string;
};

/**
 * The card under a message: site name, title, description and a square
 * thumbnail. The whole card is one link, named by all of its text, so the
 * name holds everything the card shows (WCAG 2.5.3 Label in Name).
 */
export const ChatLinkPreviewCard: React.FC<ChatLinkPreviewCardProps> = ({
  preview,
  opensInNewTab,
  className,
}) => {
  const { url, title, description, image } = preview;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer ugc"
      className={cn(
        'flex max-w-[30rem] gap-3 rounded-md border border-border-1 bg-(--chat-bubble-bg) p-2.5',
        // In a narrow log the text column is the row, so the card spans it.
        '@max-lg/chat:max-w-none',
        'text-(--text) no-underline transition-colors hover:border-border-2 hover:bg-(--chat-row-hover-bg)',
        'focus-visible:ring-2 focus-visible:ring-(--focus-ring) focus-visible:outline-hidden',
        className,
      )}
    >
      {image && (
        // A fixed box, so the row is its final height before the image lands
        // and a late load never pushes the last row out of view.
        <img
          src={image.src}
          alt=""
          width={64}
          height={64}
          loading="lazy"
          decoding="async"
          className="size-16 shrink-0 rounded bg-(--chat-row-hover-bg) object-cover"
        />
      )}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5 self-center">
        <span className="truncate text-[11px] font-semibold tracking-[0.06em] uppercase text-(--text-subtle)">
          {previewLabel(preview)}
        </span>
        {title && <span className="line-clamp-2 font-semibold leading-snug">{title}</span>}
        {description && (
          <span className="line-clamp-2 text-[0.8125rem] leading-snug text-(--text-muted)">
            {description}
          </span>
        )}
        <span className="sr-only">{opensInNewTab}</span>
      </span>
    </a>
  );
};
ChatLinkPreviewCard.displayName = 'Chat.LinkPreviewCard';
