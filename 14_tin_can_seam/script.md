# Episode 14 — The Seam on a Tin Can

Duration: ~31 s · 1080x1920 · 30 fps · 9 beats · English VO (edge-tts, en-US-BrianMultilingualNeural +14%)

Hook: **THE RIM IS / FOLDED**

## Beats

| # | Line | Visual |
|---|------|--------|
| 1 | The rim of a tin can is not welded. It is folded. | 3D can, slow spin, label and rim |
| 2 | The lid is rolled into a hook that points down. | Card: the lid edge curling into a hook |
| 3 | The can's edge is flared into a cup that points up. | Card: the body wall flaring into a cup |
| 4 | Two steel rollers press the hooks until they lock into each other. | Card: two rollers over the seam |
| 5 | A bead of sealing compound is trapped inside the fold. | Card: hook and cup with the yellow sealant bead |
| 6 | The finished seam is five layers of steel, flattened together. | Card: five stacked layers, numbered |
| 7 | The fold is the seal. There is no weld and no glue. | 3D close-up on the rim, seam glowing |
| 8 | It is made cold, so the lining inside the can is never burned. | Card: seam with a crossed-out heat mark |
| 9 | Five thicknesses of steel. That is the whole trick. | 3D wide on the can, seam glowing |

## Notes

- Facts: a can lid is curled into a hook, the body is flanged into a cup, and two seaming rollers interlock them. The finished double seam is five thicknesses of plate: two from the body hook, two from the lid hook, plus the fold. A rubber-like sealing compound is applied to the lid curl before seaming.
- The seam is formed cold, so the internal lacquer lining is not damaged.
- Metal uses a small procedural environment map (equirect gradient + PMREM) so the steel reflects something instead of rendering black.

## Rebuild

```bash
python3 14_tin_can_seam/scripts/synth_audio.py     # needs edge-tts + network
python3 14_tin_can_seam/scripts/mix_audio.py
node 14_tin_can_seam/scripts/render_episode.mjs --1080p --fresh --port 6350
bash 14_tin_can_seam/scripts/assemble_episode.sh
```
