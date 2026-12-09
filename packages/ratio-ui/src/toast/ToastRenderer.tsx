// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

'use client';

import type React from 'react';
import {
  UNSTABLE_Toast as Toast,
  UNSTABLE_ToastContent as ToastContent,
  UNSTABLE_ToastRegion as ToastRegion,
  Button,
  Text,
} from 'react-aria-components';

import type { Status } from '../tokens/colors';
import { toastQueue, type ToastContent as ToastContentData } from './toastQueue';
import './Toast.css';

const statusClasses: Record<Status, string> = {
  neutral: 'bg-neutral-700 text-white',
  info: 'bg-info text-info-on',
  success: 'bg-success text-success-on',
  warning: 'bg-warning text-warning-on',
  error: 'bg-error text-error-on',
};

/** Built-in text of `ToastRenderer`. Each entry falls back to English. */
export interface ToastRendererLabels {
  /** Name of each toast's close button. @default 'Close' */
  close?: string;
}

export interface ToastRendererProps {
  labels?: ToastRendererLabels;
}

export const ToastRenderer: React.FC<ToastRendererProps> = ({ labels }) => {
  return (
    <ToastRegion
      queue={toastQueue}
      className="fixed bottom-0 right-0 z-50 flex flex-col-reverse gap-2 p-4 outline-none focus-visible:outline-hidden"
    >
      {({ toast }) => {
        const { status, message, description } = toast.content as ToastContentData;
        return (
          <Toast
            toast={toast}
            data-testid={`toast-${status}`}
            className={`flex items-center gap-4 m-2 p-4 rounded-xs shadow-(--popover-shadow) min-w-[230px] max-w-[400px] outline-none focus-visible:outline-hidden ${statusClasses[status]}`}
          >
            <ToastContent className="flex flex-col flex-1 min-w-0">
              <Text slot="title" className="font-semibold text-sm">
                {message}
              </Text>
              {description && (
                <Text slot="description" className="text-xs opacity-90">
                  {description}
                </Text>
              )}
            </ToastContent>
            <Button
              slot="close"
              aria-label={labels?.close ?? 'Close'}
              className="flex flex-none items-center justify-center w-6 h-6 rounded-sm bg-transparent border-none text-current p-0 outline-none hover:bg-current/10 pressed:bg-current/15 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-current focus-visible:outline-offset-2 cursor-pointer"
            >
              ×
            </Button>
          </Toast>
        );
      }}
    </ToastRegion>
  );
};
