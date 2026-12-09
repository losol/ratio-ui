---
'@eventuras/ratio-ui': patch
---

The `secondary` variant of `Button`, and `Link variant="button-secondary"`, now stay readable inside a `.surface-dark` scope, such as `<Section dark>`, in a light theme. Before, the button took its dark `--card` fill from the scope but kept dark text, so the label nearly disappeared. The label now uses `--text`, which the scope switches together with `--card`.
