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
        "id": "line_01_hole",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 1,
        "text": "There is a hole in the top of your pen cap.",
        "gapAfter": 0.16,
    },
    {
        "id": "line_02_notink",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 2,
        "text": "It is not for the ink. It is there to save a life.",
        "gapAfter": 0.14,
    },
    {
        "id": "line_03_airway",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 3,
        "text": "If a child swallows the cap, that hole keeps air moving.",
        "gapAfter": 0.14,
    },
    {
        "id": "line_04_solid",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 4,
        "text": "A solid cap can plug the windpipe and seal it completely.",
        "gapAfter": 0.16,
    },
    {
        "id": "line_05_standard",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 5,
        "text": "So the standard says: every small cap must pass air.",
        "gapAfter": 0.14,
    },
    {
        "id": "line_06_eight",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 6,
        "text": "Eight litres a minute, through a hole about two millimetres wide.",
        "gapAfter": 0.16,
    },
    {
        "id": "line_07_vacuum",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 7,
        "text": "It also stops the cap acting like a vacuum, pulling ink out.",
        "gapAfter": 0.14,
    },
    {
        "id": "line_08_big",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 8,
        "text": "Caps too big to swallow do not need the hole at all.",
        "gapAfter": 0.14,
    },
    {
        "id": "line_09_air",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 9,
        "text": "One tiny hole. A whole airway. That is the whole trick.",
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
