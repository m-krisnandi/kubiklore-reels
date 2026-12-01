# Episode 07 — The Hole in the Airplane Window

Format: 1080x1920, 30 fps, ±40 s. English narration, burned captions inside the
Shorts safe zone (caption box bottom at 77% of frame height).

## Why this topic

Same series promise as episodes 05 and 06: a small detail you look at every time
and never question, with a physical reason and a human one behind it. The window
hole is the highest-curiosity object of the three — almost every passenger has
noticed it and almost none can explain it.

## Beats (one narration line per visual beat)

| # | Line | Visual |
|---|------|--------|
| 1 | There is a tiny hole in the airplane window. It is not a defect. | Macro on the hole, gold ring, deep blue sky behind |
| 2 | It sits in the middle pane, and it is about one millimetre across. | Window from the cabin seat, frame and sky |
| 3 | At cruise, the air outside is three times thinner than the air you are breathing. | Diagram: cabin, three panes, outside |
| 4 | So the cabin pushes outward, hard. The outer pane takes all of it. | Zoom on the middle pane and the bleed arrow |
| 5 | The hole bleeds cabin air into the gap, so the middle pane carries almost nothing. | Diagram, spare-pane framing |
| 6 | That makes it a spare. If a bird or hail cracks the outer pane, the middle one holds. | Macro: hole with frost blooming around it |
| 7 | And the hole is too small to empty the cabin quickly, so the crew has time to descend. | Diagram, tilted repeat |
| 8 | It also keeps the gap dry, so the glass does not fog from the inside. | Window from an angle, wing and engine outside |
| 9 | Three panes. One millimetre. Look at it on your next flight. | Macro again, hole ring pulsing |

## Facts used

- The hole is a bleed hole in the middle pane, roughly 1-2 mm across.
- At cruise the pressure difference is about 8 psi; the outer pane carries it.
- Cabin air passes through the hole into the gap between panes, so the middle
  pane is not loaded — it is the backup if the outer pane fails.
- The hole keeps the gap dry, preventing fog and frost between panes.
- The inner pane is a scratch pane and carries no pressure.

## Production notes

- Scene: `src/ep07/window_world.js` (window wall, frame, three panes, sky, wing,
  frost, drawn diagram), `src/ep07/main.js` (timeline, shots, overlay).
- The explanation beats use a drawn canvas diagram on a plane rather than an
  exploded 3D stack: the 3D version washed out against the transparent glass.
- Route: `index.html?ep=07`.
- Render: `node 07_airplane_window/scripts/render_episode.mjs --1080p --fresh --port 6400`
- Assemble: `bash 07_airplane_window/scripts/assemble_episode.sh`
