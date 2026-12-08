---
'@eventuras/ratio-ui-native': patch
---

Accessibility fixes in two native components:

- `Chart.Legend` with `interactive`: a series you switch off keeps its label at full contrast. Only the swatch fades now, and the struck-through label and `aria-pressed` still show it is off. Before, the whole entry faded to 55% opacity and the label dropped to about 2.5:1 contrast.
- `ChatLog` link preview cards are named by the text they show (site, title and description) instead of the title alone. Screen readers announce what is on the card, and voice-control users can activate it by saying any of that text. If you query the card by its accessible name in tests, match part of it, for example `{ name: /Map of the conference centre/ }`.
