import asyncio
import json
import os
import subprocess
import edge_tts

EP_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(EP_DIR, "audio")
os.makedirs(AUDIO_DIR, exist_ok=True)

VOICES = {
    "narrator": ("en-US-BrianMultilingualNeural", "+14%"),
}

# One narration line per visual beat.
LINES = [
    {
        "id": "line_01_hook",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 1,
        "text": "That loose hook on your tape measure is not a defect. It is the calibration.",
        "gapAfter": 0.16,
    },
    {
        "id": "line_02_slide",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 2,
        "text": "Push it, and it slides about a millimetre. That movement is the whole trick.",
        "gapAfter": 0.14,
    },
    {
        "id": "line_03_rivets",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 3,
        "text": "The rivets sit in slots, not tight holes. So the hook floats on the blade.",
        "gapAfter": 0.16,
    },
    {
        "id": "line_04_outside",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 4,
        "text": "Measure outside a board and the hook is pulled out. A gap opens behind it.",
        "gapAfter": 0.14,
    },
    {
        "id": "line_05_thickness",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 5,
        "text": "That gap is exactly the thickness of the hook itself. Nothing more.",
        "gapAfter": 0.16,
    },
    {
        "id": "line_06_inside",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 6,
        "text": "Measure inside a corner and the hook slides back, flush with the blade.",
        "gapAfter": 0.16,
    },
    {
        "id": "line_07_zero",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 7,
        "text": "Pushed, the tape starts at the hook face. Pulled, it starts at the far side.",
        "gapAfter": 0.14,
    },
    {
        "id": "line_08_cancel",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 8,
        "text": "Both land on the same zero. The slack cancels its own thickness.",
        "gapAfter": 0.16,
    },
    {
        "id": "line_09_break",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 9,
        "text": "Bend the hook, or clamp it tight, and your two readings stop agreeing.",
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

        entry = {
            "id": item["id"],
            "speaker": item["speaker"],
            "kind": item["kind"],
            "beat": item["beat"],
            "text": item["text"],
            "wavFile": f"{item['id']}.wav",
            "startSec": round(t_cursor, 3),
            "durationSec": round(dur, 3),
            "endSec": round(t_cursor + dur, 3),
        }
        timeline.append(entry)
        print(f"{item['id']:16s} | {entry['startSec']:6.2f}s -> {entry['endSec']:6.2f}s ({dur:.2f}s)")
        t_cursor += dur + item["gapAfter"]

    total_dur = round(t_cursor, 2)
    with open(os.path.join(AUDIO_DIR, "dialogue_timeline.json"), "w") as f:
        json.dump({"totalDurationSec": total_dur, "lines": timeline}, f, indent=2)

    words = sum(len(l["text"].split()) for l in LINES)
    print(f"TOTAL_DURATION_SEC: {total_dur}")
    print(f"WPM (overall): {words / (total_dur / 60):.0f}")


if __name__ == "__main__":
    asyncio.run(synth_all())
