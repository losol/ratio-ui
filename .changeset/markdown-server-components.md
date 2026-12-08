---
'@eventuras/markdown': patch
'@eventuras/markdown-react': patch
---

`MarkdownContent` and `MarkdownEngine` now work from a React Server Component.

Importing either from a server component failed with `createContext is not a function`: the engine passed its settings to the rendered elements through React context, and so did `MarkdownContent` for the GitHub alert titles, and React's server build has no context. Neither uses context any more, so a server page can render markdown without a `'use client'` wrapper. Nothing changes in how they render. Passing the same props again, even as new objects, still re-renders the content instead of remounting it, as in 0.16.2. Two changes remount part of it: switching `allowExternalLinks` remounts the links and images, and new `labels.callouts` (a language switch, say) remount the alerts, because each label set has its own callout component.

`createCalloutComponents(labels)` now returns the same `callout` component for equal labels, even from a new object, so calling it during render no longer remounts the callouts.
