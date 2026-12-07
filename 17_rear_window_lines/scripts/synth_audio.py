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
        "id": "line_01_glass",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 1,
        "text": "Look at the lines on a car's rear window. They are not decoration.",
        "gapAfter": 0.16,
    },
    {
        "id": "line_02_wire",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 2,
        "text": "Each thin line is a wire, baked right into the glass.",
        "gapAfter": 0.14,
    },
    {
        "id": "line_03_current",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 3,
        "text": "Switch on the defroster, and current runs through them.",
        "gapAfter": 0.14,
    },
    {
        "id": "line_04_warm",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 4,
        "text": "They warm the glass, and the frost slides off.",
        "gapAfter": 0.16,
    },
    {
        "id": "line_05_bus",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 5,
        "text": "Two thicker bands at the sides feed power to every line.",
        "gapAfter": 0.14,
    },
    {
        "id": "line_06_antenna",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 6,
        "text": "In many modern cars, that same grid is the radio antenna.",
        "gapAfter": 0.14,
    },
    {
        "id": "line_07_split",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 7,
        "text": "A module at the glass edge splits the heat from the radio signal.",
        "gapAfter": 0.16,
    },
    {
        "id": "line_08_break",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 8,
        "text": "Break one line, and the heat stops where the radio fades.",
        "gapAfter": 0.14,
    },
    {
        "id": "line_09_close",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 9,
        "text": "A heater and an ear. That is what those lines are.",
        "gapAfter": 0.10,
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
        print(f"{item['id']:16s} | {t_cursor:6.2f}s -> {t_cursor + dur:6.2f}s")
        t_cursor += dur + item["gapAfter"]

    total = round(t_cursor, 2)
    with open(os.path.join(AUDIO_DIR, "dialogue_timeline.json"), "w") as f:
        json.dump({"totalDurationSec": total, "lines": timeline}, f, indent=2)
    print(f"TOTAL_DURATION_SEC: {total}")


if __name__ == "__main__":
    asyncio.run(synth_all())
