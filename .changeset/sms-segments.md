---
'@eventuras/ratio-ui-core': minor
---

New `@eventuras/ratio-ui-core/sms` entry with `smsSegments(text)`: the encoding (`GSM-7`, or `UCS-2` once a character such as an emoji falls outside the GSM set), the units counted against the limit (extension characters like `€` and `{` take two), the number of messages (160/70 for one, 153/67 each when concatenated) and the room left in the last one. Pure, so a server can check a text the same way the form does.
