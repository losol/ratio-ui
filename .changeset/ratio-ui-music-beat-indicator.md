---
'@eventuras/ratio-ui-music': minor
---

Add `BeatIndicator` to `@eventuras/ratio-ui-music`: a dot and the numbers of a bar, with the beat now filled.

- `current` lights the beat's number, `beats` sets how many, and `countIn` gives the count-in its own colour. The dot takes the `--beat-*` colours: accent on beat 1, and `--beat-off` while stopped.
- `onBeat` pulses the dot on a beat (1.25 times its size, 1.5 on beat 1, over 100 ms). `still`, and reduced motion, only change its colour.
- The visuals are hidden from assistive technology. One visually hidden span says the beat, through `labels.beat`; it is not a live region.
