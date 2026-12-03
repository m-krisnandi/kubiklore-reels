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
        "id": "line_01_arrow",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 1,
        "text": "There is a small arrow moulded into the side of your tyre.",
        "gapAfter": 0.16,
    },
    {
        "id": "line_02_points",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 2,
        "text": "It is not a logo. It points at a narrow bar hidden in the tread.",
        "gapAfter": 0.14,
    },
    {
        "id": "line_03_mould",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 3,
        "text": "That bar is cast into the same mould as the tread, so it is rubber too.",
        "gapAfter": 0.16,
    },
    {
        "id": "line_04_height",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 4,
        "text": "It stands one point six millimetres above the bottom of the groove.",
        "gapAfter": 0.14,
    },
    {
        "id": "line_05_legal",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 5,
        "text": "That is the legal minimum tread depth, so the bar is the end of the tyre.",
        "gapAfter": 0.16,
    },
    {
        "id": "line_06_wear",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 6,
        "text": "As the rubber wears, the groove gets shallower and the bar climbs upward.",
        "gapAfter": 0.14,
    },
    {
        "id": "line_07_flush",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 7,
        "text": "When the tread is level with the bar, it is done. Replace it.",
        "gapAfter": 0.16,
    },
    {
        "id": "line_08_sunk",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 8,
        "text": "It sits down inside the groove on purpose, where the road cannot rub it off.",
        "gapAfter": 0.14,
    },
    {
        "id": "line_09_four",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 9,
        "text": "Four arrows, four bars. Find one, and you have checked the whole tyre.",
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
        print(f"{item['id']:14s} | {t_cursor:6.2f}s -> {t_cursor + dur:6.2f}s")
        t_cursor += dur + item["gapAfter"]

    total = round(t_cursor, 2)
    with open(os.path.join(AUDIO_DIR, "dialogue_timeline.json"), "w") as f:
        json.dump({"totalDurationSec": total, "lines": timeline}, f, indent=2)
    print(f"TOTAL_DURATION_SEC: {total}")


if __name__ == "__main__":
    asyncio.run(synth_all())
