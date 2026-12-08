---
'@eventuras/markdown': patch
'@eventuras/markdown-react': patch
---

`MarkdownContent` and `MarkdownEngine` now work from a React Server Component.

Importing either from a server component failed with `createContext is not a function`: the engine passed its settings to the rendered elements through React context, and so did `MarkdownContent` for the GitHub alert titles, and React's server build has no context. Neither uses context any more, so a server page can render markdown without a `'use client'` wrapper. Nothing changes in how they render. New props still re-render the content instead of remounting it, as in 0.16.2; the one exception is switching `allowExternalLinks`, which now remounts the links and images.

`createCalloutComponents(labels)` now returns the same `callout` component for equal labels, even from a new object, so calling it during render no longer remounts the callouts.
