---
'@eventuras/ratio-ui': minor
---

`Image` takes `expandable`, so a reader can open a picture as large as the screen allows. It suits a picture too fine to read in the text column, such as an ECG strip or an X-ray. The picture becomes a button named after its `alt` text, with an "Enlarge image" hint. Pressing it opens the file in a full-size `Dialog`, fitted to the screen, with a toggle to the file's actual size, which pans both ways. A link opens the file in a new tab.

```tsx
<Image src={url} alt="ECG, lead II" width={720} height={180} expandable />
<Image src={thumb} alt="Chest X-ray" expandable={{ src: original, width: 3000, height: 2400, showOriginalLink: false }} />
```

`labels` translates the built-in text (`expand`, `close`, `openOriginal`, `actualSize`, `fitToScreen`). A caption stays outside the button.

`Image` still renders in a server component, and the thumbnail still goes through the renderer, so `@eventuras/ratio-ui-next`'s `Image` takes the prop as it is. The full-size view is a plain `<img>` with the file itself. Without `expandable` the markup is unchanged. The dialog's code downloads only when a reader is about to open a picture; a page that only imports `Image` gets about 2 kB (gzip) of client code for the button.
