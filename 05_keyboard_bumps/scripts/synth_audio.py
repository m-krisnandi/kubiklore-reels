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
        "text": "Every keyboard has two tiny bumps. They are not for typing.",
        "gapAfter": 0.16,
    },
    {
        "id": "line_02_look",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 2,
        "text": "Look down. The F key and the J key each carry one.",
        "gapAfter": 0.14,
    },
    {
        "id": "line_03_blind",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 3,
        "text": "A blind typist cannot see the keys, so the bumps mark where both hands start.",
        "gapAfter": 0.16,
    },
    {
        "id": "line_04_homerow",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 3,
        "text": "Eight fingers rest across that row. It is called the home row.",
        "gapAfter": 0.14,
    },
    {
        "id": "line_05_short",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 4,
        "text": "From there, every key is one short move away. Find the bumps, and you never look down again.",
        "gapAfter": 0.16,
    },
    {
        "id": "line_06_origin",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 5,
        "text": "But the bumps were not added to sell keyboards. They were added so blind workers could type as fast as anyone.",
        "gapAfter": 0.16,
    },
    {
        "id": "line_07_everywhere",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 5,
        "text": "Now every laptop, every cheap keyboard, every cash register carries them.",
        "gapAfter": 0.14,
    },
    {
        "id": "line_08_thumbs",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 5,
        "text": "You have run your fingers over them a thousand times, and never once noticed.",
        "gapAfter": 0.16,
    },
    {
        "id": "line_09_cta",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 6,
        "text": "Which hidden design do you use every day, and never notice?",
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
