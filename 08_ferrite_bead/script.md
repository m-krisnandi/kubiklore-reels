# Episode 08 — The Lump on Your Charger Cable

Format: 1080x1920, 30 fps, ±40 s. English narration, burned captions inside the
Shorts safe zone (caption box bottom at 77% of frame height, two lines max).

## Why this topic

Episodes 05-07 covered a keyboard, a fuel gauge and an airplane window. This one
moves to the object people touch every single day and look at without seeing: the
plastic cylinder moulded onto a charger cable. Almost everyone has one within
arm's reach and almost nobody knows it is a lump of iron oxide doing radio
enforcement work. Same series promise: small detail, physical reason, one twist
at the end.

The twist that earns the last beat: not every cable has the lump any more, and the
reason is not that the problem went away.

## Beats (one narration line per visual beat)

| # | Line | Visual |
|---|------|--------|
| 1 | There is a lump on your charger cable, and it is not plastic. | Macro on the lump, cable running out of frame both ways |
| 2 | Snap it open and you find a black ring of ferrite, iron oxide baked with other metals. | Cutaway: shell halves apart, black ferrite ring on the wire |
| 3 | Your cable is a very good antenna. It broadcasts the signals running inside it. | Full cable in a dark room, pulses running along it |
| 4 | That noise leaks into radios, into wifi, and into anything with a screen nearby. | Diagram: cable radiating into a radio and a screen |
| 5 | The ferrite is a choke. High frequency noise hits it and simply cannot pass. | Pulses run at the bead and die against it |
| 6 | And it does not bounce the noise back. The energy turns into a little heat. | Macro on the ring, warm glow pulse at its surface |
| 7 | It sits near the plug because that end of the cable radiates the hardest. | Pull back along the cable to the plug |
| 8 | Some cables skip the lump. Better shielding, and a stricter design, do the same job. | Diagram: modern cable, shielding layer instead of bead |
| 9 | One lump. And a cable that stops shouting. Check your own tonight. | Macro again, ring pulsing |

## Facts used

- The lump is a ferrite bead, also called a ferrite choke.
- It is a hollow cylinder of ferrite: iron oxide alloyed with other metals, cased
  in plastic. Cut the plastic open and it is a black metal cylinder.
- Cables act as antennas: they broadcast the signals they carry and can also pick
  interference up. The bead chokes radio-frequency energy at that point.
- The blocked energy is dissipated as low-level heat in the ferrite, not reflected.
- Beads sit near the ends of a cable because that is where radiation is strongest.
- Beads are often fitted for regulatory EMI compliance; some cables now meet the
  same limits with shielding and layout instead.

## Production notes

- Scene: `src/ep08/cable_world.js` (cable, plug, device, two-half bead shell,
  ferrite ring, noise pulses, drawn diagram), `src/ep08/main.js` (timeline,
  shots, overlay).
- Explanation beats use a drawn canvas diagram, same as episode 07.
- Route: `index.html?ep=08`.
- Render: `node 08_ferrite_bead/scripts/render_episode.mjs --1080p --fresh --port 6402`
- Assemble: `bash 08_ferrite_bead/scripts/assemble_episode.sh`
