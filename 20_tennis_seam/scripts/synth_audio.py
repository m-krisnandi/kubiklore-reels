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
        "id": "line_01_seam",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 1,
        "text": "The curved seam on a tennis ball is not a seam in the rubber.",
        "gapAfter": 0.16,
    },
    {
        "id": "line_02_shells",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 2,
        "text": "Under the fuzz is a hollow rubber ball, made from two half-shells.",
        "gapAfter": 0.12,
    },
    {
        "id": "line_03_pressure",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 3,
        "text": "They are sealed with air inside, around twelve pounds per square inch.",
        "gapAfter": 0.12,
    },
    {
        "id": "line_04_can",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 4,
        "text": "Rubber slowly leaks that air, so new balls ship in pressurised cans.",
        "gapAfter": 0.12,
    },
    {
        "id": "line_05_dogbone",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 5,
        "text": "Two dog-bone shaped felt panels are glued over the core.",
        "gapAfter": 0.12,
    },
    {
        "id": "line_06_edges",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 6,
        "text": "Their edges meet along that curve. The seam is the join.",
        "gapAfter": 0.12,
    },
    {
        "id": "line_07_cure",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 7,
        "text": "Heat and pressure fuse the edges into one skin.",
        "gapAfter": 0.12,
    },
    {
        "id": "line_08_steam",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 8,
        "text": "Then a steam bath fluffs the felt and hides the ridge.",
        "gapAfter": 0.12,
    },
    {
        "id": "line_09_close",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 9,
        "text": "So the seam is not a weak point. It is the glue line.",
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
