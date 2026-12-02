# Episode 09 — The Holes in Your Plug

Format: 1080x1920, 30 fps, ±41 s. English narration, burned captions inside the
Shorts safe zone (two lines max, caption box bottom at 77% of frame height).

## Beats

| # | Line | Visual |
|---|------|--------|
| 1 | Those two little holes in a plug pin. Almost everyone is wrong about them. | Macro from above: two brass blades, gold-ringed holes |
| 2 | The story goes that a pin in the socket clicks into the hole and holds the plug. | Plug entering the socket, side view |
| 3 | That was true once. The 1913 plug patent had notches, and sockets gripped them. | Diagram: 1913 notch vs today's hole |
| 4 | Then sockets stopped bothering. The notches became holes. The holes stayed. | Empty socket, two slots |
| 5 | Today the hole is a factory tool. The brass blades are stamped flat from a coil. | Blades from above, angled |
| 6 | Steel pins through the holes hold the blades straight while the plastic sets. | Mould: steel pins through the holes, translucent block |
| 7 | Without that anchor, the pressure would skew them out of line. | Blades skewed apart |
| 8 | A skewed pin binds in the socket. So the hole is a jig that never left the part. | Plug into socket, side view |
| 9 | Two holes. Not a lock. A scar from how it was made. | Macro again |

## Facts used

- The original 1913 separable attachment plug patent did have notches that a
  mechanism inside the socket engaged.
- Modern sockets no longer have pins that engage the holes; the holes remain.
- The blades are stamped flat from brass strip; pins run through the holes and
  hold the blades in alignment during overmoulding of the plastic body.
- A skewed blade binds when inserted, so the hole doubles as a manufacturing jig.

## Production notes

- Scene: `src/ep09/plug_world.js`, timeline in `src/ep09/main.js`.
- Route: `index.html?ep=09`.
- Render: `node 09_plug_holes/scripts/render_episode.mjs --1080p --fresh --port 6406`
- Assemble: `bash 09_plug_holes/scripts/assemble_episode.sh`
