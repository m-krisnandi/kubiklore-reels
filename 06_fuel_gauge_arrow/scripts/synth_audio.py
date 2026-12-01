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

# One narration line per visual beat. No character dialogue: the retention
# cliff in ep 01/02 landed exactly where dialogue replaced narration.
LINES = [
    {
        "id": "line_01_hook",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 1,
        "text": "There is a small arrow next to your fuel gauge. It is not decoration.",
        "gapAfter": 0.16,
    },
    {
        "id": "line_02_look",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 2,
        "text": "Look at it the next time you drive a car that is not yours.",
        "gapAfter": 0.14,
    },
    {
        "id": "line_03_side",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 2,
        "text": "It points to the side of the car where the fuel door sits.",
        "gapAfter": 0.16,
    },
    {
        "id": "line_04_rain",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 3,
        "text": "That idea came from one bad morning. Rain, a borrowed car, and a pump on the wrong side.",
        "gapAfter": 0.14,
    },
    {
        "id": "line_05_ford",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 3,
        "text": "The man was a Ford interior designer. He went back to his office still soaked, and wrote a one page memo.",
        "gapAfter": 0.16,
    },
    {
        "id": "line_06_memo",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 4,
        "text": "Put a marker beside the gauge, he wrote, that shows which side the filler door is on.",
        "gapAfter": 0.16,
    },
    {
        "id": "line_07_1989",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 4,
        "text": "Ford approved it that year. The arrow reached showrooms in nineteen eighty nine.",
        "gapAfter": 0.14,
    },
    {
        "id": "line_08_law",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 5,
        "text": "No law requires it. Every other carmaker copied it anyway, because it solves a problem everyone has.",
        "gapAfter": 0.16,
    },
    {
        "id": "line_09_cta",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 6,
        "text": "The little pump icon is not reliable. The arrow is. So which side is your car on?",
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
