---
'@eventuras/ratio-ui': minor
---

`Select` and `SearchField` now declare every prop themselves instead of inheriting React Aria's, so a React Aria release can no longer change their API. Nothing is removed: the props they accept are the same. The React Aria props they do not support are deprecated and go in 3.0: `selectionMode`, `shouldCloseOnSelect`, `disabledKeys` (use `disabled` on the option), `allowsEmptyCollection`, `validate`, `validationBehavior`, `excludeFromTabOrder`, `slot` and `render`, and `type` on `SearchField`.
