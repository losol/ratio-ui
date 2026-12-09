---
'@eventuras/markdown-core': patch
'@eventuras/markdown-react': patch
'@eventuras/markdown': patch
---

GitHub alerts keep their type when you render with `rehype-raw`. `rehype-raw` re-parses the tree, and the alert type comes back as the hast property `dataCalloutType`, which `calloutSanitizeSchema` did not allow, so sanitization dropped it and every alert rendered as NOTE. This also affected callouts written as raw HTML (`<callout data-callout-type="WARNING">`). The schema now allows the type under both names. If you merge your own schema instead of using `calloutSanitizeSchema`, allow `dataCalloutType` on `callout` as well.
