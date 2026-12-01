# Episode 05 — The Two Bumps on Your Keyboard

**Format:** 1080×1920, 30 fps, ~41 s, English VO, burned captions in the Shorts safe zone.
**Hook:** "Every keyboard has two tiny bumps. They are not for typing."
**Payoff:** they are a tactility system for blind typists, standardised onto every keyboard since.

## Beats

| # | t (s) | Visual | Narration |
|---|-------|--------|-----------|
| 1 | 0.0–3.7 | macro on the F key, bump glowing | Every keyboard has two tiny bumps. They are not for typing. |
| 2 | 3.9–7.3 | macro on the J key | Look down. The F key and the J key each carry one. |
| 3 | 7.4–11.9 | home row lit, Leo standing at the row | A blind typist cannot see the keys, so the bumps mark where both hands start. |
| 4 | 12.1–15.8 | top-down over the home row | Eight fingers rest across that row. It is called the home row. |
| 5 | 16.0–21.6 | low angle along the row, bumps pulsing | From there, every key is one short move away. Find the bumps, and you never look down again. |
| 6 | 21.7–27.8 | wide keyboard, home stripe visible | But the bumps were not added to sell keyboards… blind workers could type as fast as anyone. |
| 7 | 27.9–32.5 | wide, Leo and Mina at the row | Now every laptop, every cheap keyboard, every cash register carries them. |
| 8 | 32.6–37.0 | macro on F, slow push | You have run your fingers over them a thousand times, and never once noticed. |
| 9 | 37.2–40.8 | wide end card | Which hidden design do you use every day, and never notice? |

## Production notes

- World: `src/ep05/keyboard_world.js` — keycaps 0.62 m, home row is row 4 of 5, bumps on column index 2 and 5 (F and J).
- Camera lives above the key plane; any shot below y = 0.5 clips through the keycaps.
- Cast appears in shots 4 and 7 only, standing between the keys at `surfaceTopY` 0.44.
- Audio: `scripts/synth_audio.py` (edge-tts `en-US-BrianMultilingualNeural`, +14%) then `scripts/mix_audio.py` (desk room tone + two key clicks).
- Render: `node scripts/render_episode.mjs --1080p --fresh`, assemble with `scripts/assemble_episode.sh`.
