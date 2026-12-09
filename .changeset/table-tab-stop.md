---
'@eventuras/ratio-ui': patch
---

`Table`'s scroll container is now a tab stop only while the table is wider than it. Before, every table added an extra, unnamed tab stop, even one that never scrolls. A wide table can still be scrolled by keyboard. The container measures overflow in a small client part, so the table markup still renders on the server.
