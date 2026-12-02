import asyncio
import json
import os
import subprocess
import edge_tts

EP_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(EP_DIR, "audio")
os.makedirs(AUDIO_DIR, exist_ok=True)

VOICES = {"narrator": ("en-US-BrianMultilingualNeural", "+14%")}

LINES = [
    {
        "id": "line_01_band",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 1,
        "text": "The black dotted band around your windscreen is not there to look good.",
        "gapAfter": 0.16,
    },
    {
        "id": "line_02_baked",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 2,
        "text": "It is a ceramic paste, printed on the glass and baked in before the glass is bent.",
        "gapAfter": 0.14,
    },
    {
        "id": "line_03_glue",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 3,
        "text": "The solid part hides the bead of glue that holds the glass to the car.",
        "gapAfter": 0.16,
    },
    {
        "id": "line_04_uv",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 4,
        "text": "It also blocks sunlight, because the glue dies in ultraviolet light.",
        "gapAfter": 0.14,
    },
    {
        "id": "line_05_hit",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 5,
        "text": "The sun hits the ceramic first, and the bond underneath is spared.",
        "gapAfter": 0.16,
    },
    {
        "id": "line_06_dots",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 6,
        "text": "The dots are a fade, so the band never ends in a hard line.",
        "gapAfter": 0.14,
    },
    {
        "id": "line_07_heat",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 7,
        "text": "That fade also spreads the heat when the glass is bent, so it cools evenly.",
        "gapAfter": 0.16,
    },
    {
        "id": "line_08_aerial",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 8,
        "text": "On many cars the radio antenna is printed in the same ceramic, up in that band.",
        "gapAfter": 0.14,
    },
    {
        "id": "line_09_three",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 9,
        "text": "One band, three jobs: hide the glue, block the sun, carry the signal.",
        "gapAfter": 0.20,
    },
]


def wav_duration(path):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "default=nw=1:nk=1", path],
        capture_output=True, text=True, check=True,
    )
    return float(out.stdout.strip())


async def synth_all():
    timeline = []
    t_cursor = 0.0
    for item in LINES:
        voice, rate = VOICES[item["speaker"]]
        mp3_path = os.path.join(AUDIO_DIR, f"{item['id']}.mp3")
        wav_path = os.path.join(AUDIO_DIR, f"{item['id']}.wav")
        communicate = edge_tts.Communicate(item["text"], voice, rate=rate)
        await communicate.save(mp3_path)
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-i", mp3_path,
             "-ar", "48000", "-ac", "1", wav_path],
            check=True,
        )
        dur = wav_duration(wav_path)
        timeline.append({
            "id": item["id"],
            "speaker": item["speaker"],
            "kind": item["kind"],
            "beat": item["beat"],
            "text": item["text"],
            "wavFile": f"{item['id']}.wav",
            "startSec": round(t_cursor, 3),
            "durationSec": round(dur, 3),
            "endSec": round(t_cursor + dur, 3),
        })
        print(f"{item['id']:14s} | {t_cursor:6.2f}s -> {t_cursor + dur:6.2f}s")
        t_cursor += dur + item["gapAfter"]

    total = round(t_cursor, 2)
    with open(os.path.join(AUDIO_DIR, "dialogue_timeline.json"), "w") as f:
        json.dump({"totalDurationSec": total, "lines": timeline}, f, indent=2)
    print(f"TOTAL_DURATION_SEC: {total}")


if __name__ == "__main__":
    asyncio.run(synth_all())
