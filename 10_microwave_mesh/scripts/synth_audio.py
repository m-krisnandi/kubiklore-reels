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
        "text": "That metal mesh on your microwave door is not a screen. It is a shield.",
        "gapAfter": 0.16,
    },
    {
        "id": "line_02_cage",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 2,
        "text": "It is the same trick as a cage of metal wrapped around a radio.",
        "gapAfter": 0.14,
    },
    {
        "id": "line_03_wave",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 3,
        "text": "Microwaves run at 2.45 gigahertz. That is a wave about 12 centimetres long.",
        "gapAfter": 0.16,
    },
    {
        "id": "line_04_holes",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 4,
        "text": "The holes in that mesh are about two millimetres. Far, far smaller.",
        "gapAfter": 0.14,
    },
    {
        "id": "line_05_stops",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 5,
        "text": "A wave cannot squeeze through a gap much smaller than itself. It stops.",
        "gapAfter": 0.16,
    },
    {
        "id": "line_06_reflect",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 6,
        "text": "So where does it go? The metal's electrons slosh and throw it back out.",
        "gapAfter": 0.14,
    },
    {
        "id": "line_07_light",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 7,
        "text": "Light is a wave too, about 500 nanometres. It walks straight through.",
        "gapAfter": 0.16,
    },
    {
        "id": "line_08_seam",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 8,
        "text": "One gap matters: the door edge. A long thin slot would leak, so it is sealed.",
        "gapAfter": 0.14,
    },
    {
        "id": "line_09_cta",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 9,
        "text": "Same metal, two different waves. One gets in. One bounces off.",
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
