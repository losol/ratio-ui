---
'@eventuras/ratio-ui': patch
---

Accessible names now contain the text the controls show (WCAG 2.5.3 Label in Name), so speech-input users can say what they see:

- `CopyLabel`: the copy button is named by its label and value ("API key demo_api_key_…") instead of "Copy API key to clipboard". `labels.copyValue` still sets that sentence, now as the button's description.
- `Chat.LinkPreviewCard` (link previews in `ChatLog` and `ChatMessageCard`): the card link is named by all of its text — site, title and description — followed by the new-tab note, instead of the title alone.
- `CommandPalette`: the trigger button is named by its visible placeholder and shortcut hint instead of an `aria-label` that left the hint out. On narrow screens, where only the icon shows, the placeholder stays as screen-reader text. The button also declares its shortcut with `aria-keyshortcuts`.

Tests that find these controls by their old names need the new ones.
