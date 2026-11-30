# Episode 04: Every Lift Has a Mirror — And It's Not for Your Hair

- **Format:** `9:16` Reels / Shorts (`1080x1920`)
- **Duration:** ~39.8 seconds
- **Language:** `en-US`
- **Cast:** Leo (fixes his hair non-stop), Mina (also fixes her hair), Pak Hendra (also fixes his hair), wheelchair passenger
- **Setting:** Interior of lift no. 12 (`1u = 1m`): 3.6 m wide, 3.0 m deep, 2.75 m tall, four ceiling light panels, brass handrails, a 2.9 × 2.0 m mirror on the back wall, sliding doors and a bright landing.

**What changed vs episode 01–03 (the retention problem):** no character dialogue, one narrator only at ~175 wpm, one visual beat per narration line (10 cuts in 40 s), captions lifted to 23% from the bottom so the Shorts UI never covers them, and a lighting rig bright enough to read in a phone feed.

---

## Beat-by-Beat Screenplay

### Beat 1 — The Hook (0:00 – 3.3)
- **ON SCREEN:** Straight into the mirror. Three reflections — Leo, Mina, Pak Hendra — all with one hand up, fixing their hair. Tight, no establishing shot.
- **CAPTION BIG (overlay, 0:00 – 0:02.3):** `EVERY LIFT HAS A MIRROR`
- **NARRATOR:**
  > Every lift has a mirror. And it is not for your hair.

### Beat 2 — The Mirror Trick (3.5 – 7.8)
- **ON SCREEN:** Still in the glass: Leo's reflection, lit poster-bright. Gold mirror frame visible at the edge so the surface reads as a mirror.
- **HUD:** `THE MIRROR TRICK`
- **NARRATOR:**
  > Designers call it the mirror trick. The reason is hiding in the doorway.

### Beat 3 — Why It Is There (8.0 – 16.2)
- **ON SCREEN:** Cut to an architectural cutaway: ceiling and right wall gone, the lift seen from above at an angle. A wheelchair passenger waits at the closed doors. A red path shows him trying to turn inside the box; it cannot close the circle.
- **HUD:** `CLEAR FLOOR: 3.0 m²`
- **NARRATOR:**
  > A wheelchair cannot turn around inside a small metal box.
- **ON SCREEN:** The mirror resolves it: a green path shows him looking behind himself and reversing straight out.
- **HUD:** `REVERSE OUT — DON'T TURN`
- **NARRATOR:**
  > So engineers put a mirror on the wall: look behind you, and reverse out.

### Beat 4 — The Second Effect (16.2 – 25.4)
- **ON SCREEN:** Back to eye level. Leo faces the closed doors, mirror behind him. A cream timer badge counts up in the corner.
- **HUD:** `DOORS CLOSED · 47 s` → `SAME 47 s · DIFFERENT FEELING`
- **NARRATOR:**
  > But then they noticed something else. Waiting in a lift makes time crawl.
  > Add a mirror, and the same wait feels shorter. Not a single second changed.

### Beat 5 — The Twist (25.4 – 33.0)
- **ON SCREEN:** Mirror shot again: the crowd has stopped staring at the floor and is checking itself instead. Leo keeps fixing his hair, oblivious.
- **HUD:** `THE WAIT DID NOT CHANGE` → `THEY LOOK AT THEMSELVES INSTEAD`
- **NARRATOR:**
  > People stopped staring at the floor. They fixed their hair instead.
  > So it stayed. Half accessibility. Half vanity.

### Beat 6 — Punchline + End Card (33.0 – 39.8)
- **ON SCREEN:** Tight on Leo's reflection, hand still in his hair.
- **CAPTION:** "It has been watching you fix your hair for thirty years."
- **ON SCREEN:** Pull back to the full cutaway of the lift — the same diagram that explained the rule.
- **NARRATOR:**
  > It has been watching you fix your hair for thirty years.
  > Which hidden design do you use every day, and never notice?

---

## Production notes

```bash
python3 04_elevator_mirror/scripts/synth_audio.py     # narration + timing JSON
python3 04_elevator_mirror/scripts/mix_audio.py       # master_audio.wav
node 04_elevator_mirror/scripts/render_episode.mjs --qa-only --1080p   # contact frames
node 04_elevator_mirror/scripts/render_episode.mjs --1080p             # full frame render
bash 04_elevator_mirror/scripts/assemble_episode.sh   # mp4 + cover
```

Scene: `src/ep04/main.js` (shots, choreography, overlays) and `src/ep04/lift_world.js` (geometry, lights, mirror).
Load with `?ep=04` on the Vite dev server.
