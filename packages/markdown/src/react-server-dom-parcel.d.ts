// The package ships no types. These cover what MarkdownContent.rsc.test.tsx
// uses.
declare module 'react-server-dom-parcel/server' {
  export interface RenderToReadableStreamOptions {
    onError?: (error: unknown) => void;
    debugChannel?: { writable?: WritableStream<Uint8Array> };
  }

  export function renderToReadableStream(
    model: import('react').ReactNode,
    options?: RenderToReadableStreamOptions,
  ): ReadableStream<Uint8Array>;
}
