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
        "text": "There is a lump on your charger cable, and it is not plastic.",
        "gapAfter": 0.16,
    },
    {
        "id": "line_02_ferrite",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 2,
        "text": "Snap it open and you find a black ring of ferrite, iron oxide baked with other metals.",
        "gapAfter": 0.14,
    },
    {
        "id": "line_03_antenna",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 3,
        "text": "Your cable is a very good antenna. It broadcasts the signals running inside it.",
        "gapAfter": 0.16,
    },
    {
        "id": "line_04_noise",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 3,
        "text": "That noise leaks into radios, into wifi, and into anything with a screen nearby.",
        "gapAfter": 0.14,
    },
    {
        "id": "line_05_choke",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 4,
        "text": "The ferrite is a choke. High frequency noise hits it and simply cannot pass.",
        "gapAfter": 0.16,
    },
    {
        "id": "line_06_heat",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 4,
        "text": "And it does not bounce the noise back. The energy turns into a little heat.",
        "gapAfter": 0.14,
    },
    {
        "id": "line_07_place",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 5,
        "text": "It sits near the plug because that end of the cable radiates the hardest.",
        "gapAfter": 0.16,
    },
    {
        "id": "line_08_modern",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 5,
        "text": "Some cables skip the lump. The shield does the job instead.",
        "gapAfter": 0.14,
    },
    {
        "id": "line_09_cta",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 6,
        "text": "One lump. And a cable that stops shouting. Check your own tonight.",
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
