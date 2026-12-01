# Episode 06 — The Arrow Next to Your Fuel Gauge

Format: 1080x1920, 30 fps, ±44 s. English narration, burned captions inside the
Shorts safe zone (bottom of the caption box at 77% of frame height).

## Why this topic

Episode 05 covered a hidden accessibility standard. This one covers a hidden
*convenience* standard that almost every driver benefits from and almost none
can explain. Same series promise: an object you touch every day, a design
decision you never noticed, and a human reason behind it.

## Beats (one narration line per visual beat)

| # | Line | Visual |
|---|------|--------|
| 1 | There is a small arrow next to your fuel gauge. It is not decoration. | Macro on the fuel dial: pump icon and gold triangle |
| 2 | Look at it the next time you drive a car that is not yours. | Full instrument cluster, needle idling |
| 3 | It points to the side of the car where the fuel door sits. | Fuel dial close-up, E / F arc |
| 4 | That idea came from one bad morning. Rain, a borrowed car, and a pump on the wrong side. | Blocky car at a pump island, arrow pointing at the fuel door |
| 5 | The man was a Ford interior designer. He went back to his office still soaked, and wrote a one page memo. | The 1986 memo sheet on a desk |
| 6 | Put a marker beside the gauge, he wrote, that shows which side the filler door is on. | Memo close-up on the key paragraph |
| 7 | Ford approved it that year. The arrow reached showrooms in nineteen eighty nine. | Car from the opposite side, arrow still pointing at the door |
| 8 | No law requires it. Every other carmaker copied it anyway, because it solves a problem everyone has. | Wide station shot |
| 9 | The little pump icon is not reliable. The arrow is. So which side is your car on? | Fuel dial, resting on the marks |

## Facts used

- The arrow marks the side of the car that carries the fuel filler door.
- The idea is credited to Ford interior designer Jim Moylan, April 1986, after
  filling a borrowed company car from the wrong side in the rain.
- Ford approved it in 1986 and first fitted it to 1989 model year cars; other
  manufacturers adopted it voluntarily.
- No regulation requires it, and the pump icon on the dial is not a reliable
  indicator of the filler side — the arrow is.

## Production notes

- Scene: `src/ep06/dash_world.js` (instrument cluster, blocky car, pump island,
  memo sheet), `src/ep06/main.js` (timeline, shots, overlay).
- Route: `index.html?ep=06`.
- Camera distances are computed for a 9:16 frame; visible width is only 56% of
  the vertical field, so wide objects need ~5-8 m of distance at fov 46-54.
- Render: `node 06_fuel_gauge_arrow/scripts/render_episode.mjs --1080p --fresh --port 5700`
- Assemble: `bash 06_fuel_gauge_arrow/scripts/assemble_episode.sh`
