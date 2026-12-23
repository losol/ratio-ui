---
'@eventuras/ratio-ui': minor
---

New `SmsField` (beta) in `@eventuras/ratio-ui/forms` and `@eventuras/ratio-ui/forms/SmsField`: a labelled textarea with a live count of characters and SMS messages, and a warning once the text needs more than `maxSegments`. The counter text comes from `labels` (`count`, `segments`, `overLimit`), so it translates. The counter describes the field, and a polite live region announces the number of messages when it changes. Takes `errorMessage` and `isInvalid` like the other fields, and submits its text under `name`.
