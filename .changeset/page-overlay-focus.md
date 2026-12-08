---
'@eventuras/ratio-ui': patch
---

A full-screen `PageOverlay` is now a modal dialog that handles focus. It moves focus into itself when it opens, so a screen reader announces it; until now its `aria-live` region mounted together with its content and was often not read. While it is open, Tab and Shift+Tab wrap around its controls and the page behind it cannot take focus. When it closes, focus goes back to where it was. It carries `aria-modal="true"`, and it no longer sets `aria-live`. It still renders in place, not in a portal, so server-rendered markup keeps it. `SessionWarning` uses it and gets the same behaviour. An inline overlay (`fullScreen={false}`) is unchanged.
