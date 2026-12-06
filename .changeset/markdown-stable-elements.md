---
'@eventuras/markdown-react': patch
'@eventuras/markdown': patch
---

Fix: rendered markdown no longer remounts every time its parent renders again.

`MarkdownEngine` declared its element overrides (paragraphs, links, headings, code blocks and the rest) inside render, so each render handed React new component types. React then unmounted and remounted the whole document, throwing away state held below it: a highlighted code block highlighted again, a `codeBlock` that draws a diagram drew it again, and a widget in a fence restarted. The overrides are now defined once and read the renderer set, `allowExternalLinks` and `codeBlock` from context, so new props re-render the elements instead of remounting them.

`MarkdownContent` did the same with its GitHub alert panels, making a callout component per render. It now uses one, taking `labels.callouts` from context. `createCalloutComponents` is unchanged, but call it once, outside render.

`customComponents` follow the same rule: define them outside render, or memoize them.
