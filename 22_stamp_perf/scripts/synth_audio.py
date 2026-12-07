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
        "id": "line_01_teeth",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 1,
        "text": "The teeth on a postage stamp are not cut. They are punched.",
        "gapAfter": 0.16,
    },
    {
        "id": "line_02_before",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 2,
        "text": "Before eighteen fifty four, stamps came on one solid sheet.",
        "gapAfter": 0.12,
    },
    {
        "id": "line_03_sheet",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 3,
        "text": "A clerk cut them with scissors, about fifteen minutes a sheet.",
        "gapAfter": 0.12,
    },
    {
        "id": "line_04_falloff",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 4,
        "text": "A hand cut edge was smooth, and stamps peeled off in the post.",
        "gapAfter": 0.12,
    },
    {
        "id": "line_05_wheel",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 5,
        "text": "Henry Archer tried a cutting wheel first. It scored the desk.",
        "gapAfter": 0.12,
    },
    {
        "id": "line_06_pins",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 6,
        "text": "So he punched instead: sixteen pins across two centimetres.",
        "gapAfter": 0.12,
    },
    {
        "id": "line_07_gauge",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 7,
        "text": "Those pins set the gauge, the spacing every stamp still carries.",
        "gapAfter": 0.12,
    },
    {
        "id": "line_08_adopted",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 8,
        "text": "In eighteen fifty four the Post Office made the holes official.",
        "gapAfter": 0.12,
    },
    {
        "id": "line_09_close",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 9,
        "text": "So every stamp edge is a tear line, made by a pin.",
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
