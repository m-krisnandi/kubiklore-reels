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


def start_of(line_id, fallback):
    line = next((l for l in lines if l["id"] == line_id), None)
    return int(round(((line["startSec"]) if line else fallback) * 1000))


# The hook slides in its slots, then snaps back flush against the blade.
slide_ms = start_of("line_02_slide", 4.7) + 1200
snap_ms = start_of("line_06_inside", 23.0) + 1400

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

# Quiet room tone
amb_idx = len(lines)
cmd.extend([
    "-f", "lavfi", "-t", f"{total_dur:.2f}",
    "-i", "anoisesrc=color=pink:amplitude=0.005:sample_rate=48000",
])
filter_parts.append(
    f"[{amb_idx}:a]highpass=f=120,lowpass=f=900,volume=0.26,"
    f"afade=t=in:st=0:d=0.4,afade=t=out:st={max(0, total_dur - 0.6):.2f}:d=0.6[amb]"
)

# Steel sliding through a slot: a dry, short swish.
slide_idx = amb_idx + 1
cmd.extend([
    "-f", "lavfi", "-t", f"{total_dur:.2f}",
    "-i", "anoisesrc=color=brown:amplitude=0.04:sample_rate=48000",
])
filter_parts.append(
    f"[{slide_idx}:a]bandpass=f=1800:w=900,volume=0.30,"
    f"afade=t=in:st=0:d=0.03,afade=t=out:st=0.06:d=0.16,adelay={slide_ms}|{slide_ms}[slide]"
)

# Hook snapping flush: a small bright click.
snap_idx = amb_idx + 2
cmd.extend([
    "-f", "lavfi", "-t", f"{total_dur:.2f}",
    "-i", "anoisesrc=color=white:amplitude=0.03:sample_rate=48000",
])
filter_parts.append(
    f"[{snap_idx}:a]highpass=f=2600,lowpass=f=9000,volume=0.26,"
    f"afade=t=out:st=0.004:d=0.05,adelay={snap_ms}|{snap_ms}[snap]"
)

filter_parts.append("".join(labels) + f"amix=inputs={len(lines)}:duration=longest:normalize=0[speech_mono]")
filter_parts.append("[speech_mono]aformat=channel_layouts=stereo[speech]")
filter_parts.append("[amb]aformat=channel_layouts=stereo[amb_st]")
filter_parts.append("[slide]aformat=channel_layouts=stereo[sl]")
filter_parts.append("[snap]aformat=channel_layouts=stereo[sn]")
filter_parts.append(
    "[speech][amb_st][sl][sn]amix=inputs=4:duration=first:normalize=0,"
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
print("Built Episode 11 master_audio.wav:", os.path.join(OUT_DIR, "master_audio.wav"))
