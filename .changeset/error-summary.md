---
'@eventuras/ratio-ui': minor
---

New `ErrorSummary` in `@eventuras/ratio-ui/forms`: the list of a form's errors, shown above the form after a failed submit. Compose it from `ErrorSummary.Title`, an optional `ErrorSummary.Description` and one `ErrorSummary.Item` per error, with `href` pointing at the field. It takes focus when it appears, each link focuses its field, and it renders nothing without items. It is a server component; only the focus behaviour ships JavaScript. `Panel.Title` takes an `id`.
