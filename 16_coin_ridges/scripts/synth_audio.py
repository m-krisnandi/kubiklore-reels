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
        "id": "line_01_edge",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 1,
        "text": "Look at the edge of a coin. Those ridges are not decoration.",
        "gapAfter": 0.16,
    },
    {
        "id": "line_02_weight",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 2,
        "text": "A coin used to be worth exactly its weight in silver.",
        "gapAfter": 0.14,
    },
    {
        "id": "line_03_shave",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 3,
        "text": "So people shaved slivers off the rim and sold the metal.",
        "gapAfter": 0.14,
    },
    {
        "id": "line_04_plain",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 4,
        "text": "On a plain edge, a clipped coin looked perfectly normal.",
        "gapAfter": 0.16,
    },
    {
        "id": "line_05_fix",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 5,
        "text": "A ridged edge ended that. One cut, and the damage shows.",
        "gapAfter": 0.14,
    },
    {
        "id": "line_06_newton",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 6,
        "text": "In sixteen ninety-six, Isaac Newton ran the Royal Mint's great recoinage.",
        "gapAfter": 0.14,
    },
    {
        "id": "line_07_collar",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 7,
        "text": "New presses squeezed the ridges in with a steel collar.",
        "gapAfter": 0.16,
    },
    {
        "id": "line_08_touch",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 8,
        "text": "Today they help machines grip, and fingers read the coin.",
        "gapAfter": 0.14,
    },
    {
        "id": "line_09_motto",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 9,
        "text": "An ornament and a safeguard. That is what the edge is.",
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
