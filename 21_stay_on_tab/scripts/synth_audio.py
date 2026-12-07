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
        "id": "line_01_fixed",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 1,
        "text": "The tab on a drink can never comes off. That was the invention.",
        "gapAfter": 0.16,
    },
    {
        "id": "line_02_1975",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 2,
        "text": "In nineteen seventy five, Daniel Cudzik filed a tab that stayed.",
        "gapAfter": 0.12,
    },
    {
        "id": "line_03_litter",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 3,
        "text": "Before that, the ring pulled free, and the ring became litter.",
        "gapAfter": 0.12,
    },
    {
        "id": "line_04_patent",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 4,
        "text": "The patent says it plainly: a hazard to bare feet.",
        "gapAfter": 0.12,
    },
    {
        "id": "line_05_lever",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 5,
        "text": "Lift the back, and the tab pivots on a rivet, like a lever.",
        "gapAfter": 0.12,
    },
    {
        "id": "line_06_score",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 6,
        "text": "The nose presses down on a scored line, cut thin into the metal.",
        "gapAfter": 0.12,
    },
    {
        "id": "line_07_hinge",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 7,
        "text": "The panel tears along the cut and folds in on a hinge.",
        "gapAfter": 0.12,
    },
    {
        "id": "line_08_ecology",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 8,
        "text": "They called it the ecology tab. Within a decade it was everywhere.",
        "gapAfter": 0.12,
    },
    {
        "id": "line_09_close",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 9,
        "text": "So the can is built to keep its own litter.",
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
