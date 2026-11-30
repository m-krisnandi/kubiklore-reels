import json
import os
import subprocess

EP_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(EP_DIR, "audio")
OUT_DIR = os.path.join(EP_DIR, "output")
os.makedirs(OUT_DIR, exist_ok=True)

with open(os.path.join(AUDIO_DIR, "dialogue_timeline.json"), "r") as f:
    tl = json.load(f)

total_dur = tl["totalDurationSec"]
lines = tl["lines"]

cmd = ["ffmpeg", "-y"]
filter_parts = []
labels = []

for idx, line in enumerate(lines):
    wav_path = os.path.join(AUDIO_DIR, line["wavFile"])
    cmd.extend(["-i", wav_path])
    delay_ms = int(round(line["startSec"] * 1000))
    lbl = f"s{idx}"
    filter_parts.append(f"[{idx}:a]adelay={delay_ms}|{delay_ms}[{lbl}]")
    labels.append(f"[{lbl}]")

# Subtle band-limited low-volume interior store room-tone bed (zero hiss, zero rumble)
cmd.extend([
    "-f", "lavfi", "-t", f"{total_dur:.2f}",
    "-i", "anoisesrc=color=pink:amplitude=0.008:sample_rate=48000"
])
amb_idx = len(lines)
filter_parts.append(
    f"[{amb_idx}:a]highpass=f=160,lowpass=f=2200,volume=0.32,afade=t=in:st=0:d=0.6,afade=t=out:st={max(0, total_dur-0.8):.2f}:d=0.8[amb]"
)

speech_mix = "".join(labels) + f"amix=inputs={len(lines)}:duration=longest:normalize=0[speech_mono]"
filter_parts.append(speech_mix)
filter_parts.append("[speech_mono]aformat=channel_layouts=stereo[speech]")
filter_parts.append("[amb]aformat=channel_layouts=stereo[amb_st]")
filter_parts.append("[speech][amb_st]amix=inputs=2:duration=longest:normalize=0,alimiter=limit=0.84:attack=5:release=60[outa]")

cmd.extend([
    "-filter_complex", ";".join(filter_parts),
    "-map", "[outa]",
    "-ar", "48000",
    "-ac", "2",
    "-c:a", "pcm_s16le",
    os.path.join(OUT_DIR, "master_audio.wav"),
])

subprocess.run(cmd, check=True)
print("Built master_audio.wav successfully.")
