---
'@eventuras/markdown': minor
---

New `MarkdownField` (beta): write markdown in a labelled textarea and preview it with `MarkdownContent`, in two tabs. Translate the tabs with `labels` (`write`, `preview`, `emptyPreview`), pass `MarkdownContent` options through `previewProps`, and use `required`, `minLength`, `errorMessage` and `isInvalid` as on other fields. The text submits under `name` from either tab.
