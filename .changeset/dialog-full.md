---
'@eventuras/ratio-ui': minor
---

`Dialog` takes `size="full"`: the panel fills the screen less the overlay's gutter (`p-4`), in width and in height, instead of stopping at `xl`'s 896 px and 84 % of the screen height. Use it for a picture, a map or a wide table: `Dialog.Content` gets a definite height to fit them into, and scrolls as before when its content is larger. The header, the close button, focus, Escape and the backdrop work as in the other sizes, and the other sizes are unchanged.

`AlertDialog` does not take `full`: its `size` is now typed as `'sm' | 'md' | 'lg' | 'xl'`, since an alert never needs the whole screen.
