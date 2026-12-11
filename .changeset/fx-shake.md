---
'@eventuras/ratio-ui': minor
'@eventuras/ratio-ui-core': minor
---

`shake` is a new effect in `@eventuras/ratio-ui/fx` (beta): the element it is played on goes side to side, less each time, and comes to rest, as a head says no.

```tsx
import { play, shake } from '@eventuras/ratio-ui/fx';

play(shake, { origin: field });
play(shake, { origin: field, distance: 10, turns: 2 });
```

It takes `distance` (px to each side, 6 by default, at most 16) and `turns` (3 by default, at most 5). It draws nothing, so it makes no canvas, and it needs an element as `origin`. Like every effect it follows the motion rules: under `prefers-reduced-motion` the element gets the still ring instead, and inside `data-motion="none"` nothing happens.

A shake tells a reader who sees it move, and no one else. Say it in words too: an error message, `isInvalid` on the field, a live region.

In the model, `@eventuras/ratio-ui-core/fx` gains the effect kind `FxNudge` and its `FxNudgePlan`, and `FxEffect` now includes it. A renderer of your own that switches on `effect.kind` needs a branch for `'nudge'`.
