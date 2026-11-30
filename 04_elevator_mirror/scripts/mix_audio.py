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

door_line = next((l for l in lines if l["id"] == "line_08_both"), None)
door_ms = int(round(((door_line["startSec"]) if door_line else 29.0) * 1000))
glow_line = next((l for l in lines if l["id"] == "line_06_feels"), None)
chime_ms = int(round(((glow_line["startSec"] + 0.1) if glow_line else 20.6) * 1000))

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

# Lift room tone: very soft pink noise, band-limited so it reads as a cabin hum
amb_idx = len(lines)
cmd.extend([
    "-f", "lavfi", "-t", f"{total_dur:.2f}",
    "-i", "anoisesrc=color=pink:amplitude=0.006:sample_rate=48000",
])
filter_parts.append(
    f"[{amb_idx}:a]highpass=f=90,lowpass=f=700,volume=0.30,"
    f"afade=t=in:st=0:d=0.4,afade=t=out:st={max(0, total_dur - 0.6):.2f}:d=0.6[amb]"
)

# Soft mechanical door slide when the doors open
door_idx = amb_idx + 1
cmd.extend([
    "-f", "lavfi", "-t", "0.55",
    "-i", "sine=frequency=180:sample_rate=48000",
])
filter_parts.append(
    f"[{door_idx}:a]volume=0.05,lowpass=f=420,afade=t=in:st=0:d=0.06,"
    f"afade=t=out:st=0.4:d=0.14,adelay={door_ms}|{door_ms}[door]"
)

# Bright lift chime on the "feels shorter" beat
chime_idx = amb_idx + 2
cmd.extend([
    "-f", "lavfi", "-t", "0.5",
    "-i", "sine=frequency=880:sample_rate=48000",
])
filter_parts.append(
    f"[{chime_idx}:a]volume=0.035,afade=t=in:st=0:d=0.01,"
    f"afade=t=out:st=0.34:d=0.16,adelay={chime_ms}|{chime_ms}[chime]"
)

filter_parts.append("".join(labels) + f"amix=inputs={len(lines)}:duration=longest:normalize=0[speech_mono]")
filter_parts.append("[speech_mono]aformat=channel_layouts=stereo[speech]")
filter_parts.append("[amb]aformat=channel_layouts=stereo[amb_st]")
filter_parts.append("[door]aformat=channel_layouts=stereo[door_st]")
filter_parts.append("[chime]aformat=channel_layouts=stereo[chime_st]")
filter_parts.append(
    "[speech][amb_st][door_st][chime_st]amix=inputs=4:duration=longest:normalize=0,"
    "alimiter=limit=0.88:attack=5:release=60[outa]"
)

cmd.extend([
    "-filter_complex", ";".join(filter_parts),
    "-map", "[outa]",
    "-ar", "48000",
    "-ac", "2",
    "-c:a", "pcm_s16le",
    os.path.join(OUT_DIR, "master_audio.wav"),
])

subprocess.run(cmd, check=True)
print("Built Episode 4 master_audio.wav:", os.path.join(OUT_DIR, "master_audio.wav"))
