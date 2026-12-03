# Episode 13 — The Tiny Arrow on Your Tyre

Duration: ~36 s · 1080x1920 · 30 fps · 9 beats · English VO (edge-tts, en-US-BrianMultilingualNeural +14%)

Hook: **THE ARROW / IS THE GAUGE**

## Beats

| # | Line | Visual |
|---|------|--------|
| 1 | There is a small arrow moulded into the side of your tyre. | 3D tyre, slow spin, arrow visible on the sidewall |
| 2 | It is not a logo. It points at a narrow bar hidden in the tread. | Card: sidewall close-up, arrow pointing at the groove and the bar |
| 3 | That bar is cast into the same mould as the tread, so it is rubber too. | 3D close-up: deep tread blocks, bar sitting in the gap |
| 4 | It stands one point six millimetres above the bottom of the groove. | Card: groove cross-section, 1.6 mm dimension on the bar |
| 5 | That is the legal minimum tread depth, so the bar is the end of the tyre. | Card: the same section, "the last 1.6 mm of rubber" |
| 6 | As the rubber wears, the groove gets shallower and the bar climbs upward. | 3D: tread blocks shrink toward the bar, bar starts to glow |
| 7 | When the tread is level with the bar, it is done. Replace it. | Card: flush tread surface, "REPLACE THE TYRE" |
| 8 | It sits down inside the groove on purpose, where the road cannot rub it off. | Card: proud bar crossed out vs sunk bar |
| 9 | Four arrows, four bars. Find one, and you have checked the whole tyre. | Card: tyre face with the four indicators numbered |

## Notes

- Facts: tread wear indicator bars are moulded at 1.6 mm (EU/UK legal minimum; 2/32" in the US), marked on the sidewall by an arrow or the letters TWI, four per tyre.
- The 3D groove depth is exaggerated (~4x) so the bar and the wear animation read at phone size; the cross-section card carries the true 1.6 mm.
- Cards are drawn full-bleed on a 900x1600 canvas and kept above y=1040 so the burned-in caption never covers them.

## Rebuild

```bash
python3 13_tyre_wear_arrow/scripts/synth_audio.py     # needs edge-tts + network
python3 13_tyre_wear_arrow/scripts/mix_audio.py
node 13_tyre_wear_arrow/scripts/render_episode.mjs --1080p --fresh --port 6320
bash 13_tyre_wear_arrow/scripts/assemble_episode.sh
```
