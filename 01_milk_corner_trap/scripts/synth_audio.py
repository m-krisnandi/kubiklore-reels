import asyncio
import json
import os
import subprocess
import edge_tts

EP_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(EP_DIR, "audio")
os.makedirs(AUDIO_DIR, exist_ok=True)

VOICES = {
    "narrator": "en-US-BrianMultilingualNeural",
    "leo": "en-US-GuyNeural",
    "mina": "en-US-AvaNeural",
    "pak_hendra": "en-US-RogerNeural",
}

LINES = [
    {
        "id": "line_01_hook",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 1,
        "text": "You walked in for three-dollar milk, so why did you leave with forty dollars of snacks?",
        "gapAfter": 0.40,
    },
    {
        "id": "line_02a_map",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 2,
        "text": "Look at the store map.",
        "gapAfter": 0.15,
    },
    {
        "id": "line_02b_map",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 2,
        "text": "Milk, eggs, and bread are always hidden at the very back wall.",
        "gapAfter": 0.45,
    },
    {
        "id": "line_03_leo",
        "speaker": "leo",
        "kind": "dialogue",
        "listenerIds": ["mina"],
        "beat": 3,
        "text": "Just grabbing milk. Oh, these chips are half off!",
        "gapAfter": 0.30,
    },
    {
        "id": "line_04_mina",
        "speaker": "mina",
        "kind": "dialogue",
        "listenerIds": ["leo"],
        "beat": 3,
        "text": "You don't even have a basket. Look how far the milk fridge is.",
        "gapAfter": 0.45,
    },
    {
        "id": "line_05a_mech",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 4,
        "text": "Stores call this layout a forced path.",
        "gapAfter": 0.16,
    },
    {
        "id": "line_05b_mech",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 4,
        "text": "If milk sat by the door, you would pay three dollars and leave in seconds.",
        "gapAfter": 0.16,
    },
    {
        "id": "line_05c_mech",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 4,
        "text": "Putting it in the back forces you past snacks twice—walking in, and walking out.",
        "gapAfter": 0.45,
    },
    {
        "id": "line_06_hendra",
        "speaker": "pak_hendra",
        "kind": "dialogue",
        "listenerIds": ["leo", "mina"],
        "beat": 5,
        "text": "Chips, cookies, soda, chocolates, plus your three-dollar milk—forty-one fifty. Need a bag?",
        "gapAfter": 0.35,
    },
    {
        "id": "line_07a_payoff",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 5,
        "text": "You didn't lose willpower. The building guided your feet.",
        "gapAfter": 0.18,
    },
    {
        "id": "line_07b_cta",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 5,
        "text": "Which store aisle traps you every time?",
        "gapAfter": 0.85,
    },
]


def ffprobe_duration(path: str) -> float:
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            path,
        ],
        text=True,
    ).strip()
    return float(out)


async def synth_all():
    timeline = []
    t_cursor = 0.50  # 0.50s visual opener before first spoken syllable
    aligner_script = os.path.abspath(
        os.path.join(EP_DIR, "..", ".agents", "skills", "blocky-toy", "scripts", "wav-rms-viseme-aligner.mjs")
    )

    for item in LINES:
        mp3_path = os.path.join(AUDIO_DIR, f"{item['id']}.mp3")
        wav_path = os.path.join(AUDIO_DIR, f"{item['id']}.wav")
        voice = VOICES[item["speaker"]]
        communicate = edge_tts.Communicate(item["text"], voice, rate="+0%", pitch="+0Hz")
        await communicate.save(mp3_path)

        raw_dur = ffprobe_duration(mp3_path)
        fade_out_start = max(0.0, raw_dur - 0.012)
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-i",
                mp3_path,
                "-ar",
                "48000",
                "-ac",
                "1",
                "-c:a",
                "pcm_s16le",
                "-af",
                f"highpass=f=65,afade=t=in:st=0:d=0.010,afade=t=out:st={fade_out_start:.3f}:d=0.010",
                wav_path,
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )

        dur = ffprobe_duration(wav_path)
        visemes = []
        if item["kind"] == "dialogue":
            vis_out = subprocess.check_output(
                [
                    "node",
                    aligner_script,
                    "--wav",
                    wav_path,
                    "--text",
                    item["text"],
                    "--lang",
                    "en-US",
                ],
                text=True,
            )
            vis_data = json.loads(vis_out)
            visemes = vis_data.get("visemes", [])

        entry = {
            "id": item["id"],
            "speaker": item["speaker"],
            "kind": item["kind"],
            "listenerIds": item.get("listenerIds", []),
            "beat": item["beat"],
            "text": item["text"],
            "wavFile": f"{item['id']}.wav",
            "startSec": round(t_cursor, 3),
            "durationSec": round(dur, 3),
            "endSec": round(t_cursor + dur, 3),
            "visemes": visemes,
        }
        timeline.append(entry)
        print(f"{item['id']:20s} | {entry['startSec']:6.2f}s -> {entry['endSec']:6.2f}s ({dur:.2f}s) | {item['speaker']} | visemes={len(visemes)}")
        t_cursor += dur + item["gapAfter"]

    total_dur = round(t_cursor, 2)
    out_manifest = {"totalDurationSec": total_dur, "lines": timeline}
    with open(os.path.join(AUDIO_DIR, "dialogue_timeline.json"), "w") as f:
        json.dump(out_manifest, f, indent=2)
    print(f"TOTAL_DURATION_SEC: {total_dur}")


if __name__ == "__main__":
    asyncio.run(synth_all())
