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
        "id": "line_01_folded",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 1,
        "text": "The rim of a tin can is not welded. It is folded.",
        "gapAfter": 0.16,
    },
    {
        "id": "line_02_hook",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 2,
        "text": "The lid is rolled into a hook that points down.",
        "gapAfter": 0.14,
    },
    {
        "id": "line_03_cup",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 3,
        "text": "The can's edge is flared into a cup that points up.",
        "gapAfter": 0.14,
    },
    {
        "id": "line_04_rollers",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 4,
        "text": "Two steel rollers press the hooks until they lock into each other.",
        "gapAfter": 0.16,
    },
    {
        "id": "line_05_compound",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 5,
        "text": "A bead of sealing compound is trapped inside the fold.",
        "gapAfter": 0.14,
    },
    {
        "id": "line_06_layers",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 6,
        "text": "The finished seam is five layers of steel, flattened together.",
        "gapAfter": 0.16,
    },
    {
        "id": "line_07_seal",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 7,
        "text": "The fold is the seal. There is no weld and no glue.",
        "gapAfter": 0.14,
    },
    {
        "id": "line_08_cold",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 8,
        "text": "It is made cold, so the lining inside the can is never burned.",
        "gapAfter": 0.14,
    },
    {
        "id": "line_09_five",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 9,
        "text": "Five thicknesses of steel. That is the whole trick.",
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
