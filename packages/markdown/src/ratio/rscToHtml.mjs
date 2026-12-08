// The client half of MarkdownContent.rsc.test.tsx, run in its own Node
// process: React's client and server builds cannot share one, and the test
// loads everything with the `react-server` condition.
//
// Reads an RSC payload on stdin, decodes it with React's RSC client and
// renders it to HTML with `react-dom`, as a server component framework does
// for the first page load. Writes `{ html, errors }` as JSON to stdout.

import { createRequire } from 'node:module';
import { text } from 'node:stream/consumers';
import { prerenderToNodeStream } from 'react-dom/static';
import { createFromNodeStream } from 'react-server-dom-parcel/client';

// A client reference names its module by file path (vitest.rsc.config.ts).
// The RSC client loads a module through Parcel's runtime, synchronously.
const require = createRequire(import.meta.url);
globalThis.parcelRequire = (id) => require(id);

const errors = [];
const onError = (error) => {
  errors.push(String(error?.stack ?? error));
};

const root = await createFromNodeStream(process.stdin);
const { prelude } = await prerenderToNodeStream(root, { onError });
process.stdout.write(JSON.stringify({ html: await text(prelude), errors }));
