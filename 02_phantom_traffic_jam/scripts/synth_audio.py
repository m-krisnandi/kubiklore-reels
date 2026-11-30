import asyncio
import json
import os
import subprocess
import edge_tts

EP_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(EP_DIR, "audio")
os.makedirs(AUDIO_DIR, exist_ok=True)

VOICES = {
    "narrator": ("en-US-BrianMultilingualNeural", "+4%"),
    "leo": ("en-US-GuyNeural", "+2%"),
    "mina": ("en-US-AvaNeural", "+2%"),
}

LINES = [
    {
        "id": "line_01_hook",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 1,
        "text": "One tiny brake tap can lock a highway for an hour—with zero crash.",
        "gapAfter": 0.25,
    },
    {
        "id": "line_02_leo",
        "speaker": "leo",
        "kind": "dialogue",
        "listenerIds": ["mina"],
        "beat": 2,
        "text": "Wait—there's no crash ahead! Why are we stopped?",
        "gapAfter": 0.22,
    },
    {
        "id": "line_03_mina",
        "speaker": "mina",
        "kind": "dialogue",
        "listenerIds": ["leo"],
        "beat": 2,
        "text": "Watch behind. Every driver braked a little harder.",
        "gapAfter": 0.30,
    },
    {
        "id": "line_04a_wave",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 3,
        "text": "Driver one taps the brakes. Driver two reacts late and brakes harder.",
        "gapAfter": 0.14,
    },
    {
        "id": "line_04b_wave",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 3,
        "text": "That panic ripples backward into a full stop—long after car one drives away.",
        "gapAfter": 0.28,
    },
    {
        "id": "line_05a_name",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 4,
        "text": "Engineers call this a phantom traffic jam.",
        "gapAfter": 0.20,
    },
    {
        "id": "line_05b_fix",
        "speaker": "narrator",
        "kind": "narration",
        "beat": 4,
        "text": "Keep a two-car gap to absorb the wave. Ever hit traffic that vanished for no reason?",
        "gapAfter": 0.55,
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
    t_cursor = 0.06  # Immediate spoken hook (<0.1s) for Shorts retention
    aligner_script = os.path.abspath(
        os.path.join(EP_DIR, "..", ".agents", "skills", "blocky-toy", "scripts", "wav-rms-viseme-aligner.mjs")
    )

    for item in LINES:
        mp3_path = os.path.join(AUDIO_DIR, f"{item['id']}.mp3")
        wav_path = os.path.join(AUDIO_DIR, f"{item['id']}.wav")
        voice, rate = VOICES[item["speaker"]]
        communicate = edge_tts.Communicate(item["text"], voice, rate=rate, pitch="+0Hz")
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
        print(f"{item['id']:16s} | {entry['startSec']:6.2f}s -> {entry['endSec']:6.2f}s ({dur:.2f}s) | {item['speaker']} | visemes={len(visemes)}")
        t_cursor += dur + item["gapAfter"]

    total_dur = round(t_cursor, 2)
    out_manifest = {"totalDurationSec": total_dur, "lines": timeline}
    with open(os.path.join(AUDIO_DIR, "dialogue_timeline.json"), "w") as f:
        json.dump(out_manifest, f, indent=2)
    print(f"TOTAL_DURATION_SEC: {total_dur}")


if __name__ == "__main__":
    asyncio.run(synth_all())
