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

# Subtle documentary warm ambient room bed
amb_idx = len(lines)
cmd.extend([
    "-f", "lavfi", "-t", f"{total_dur:.2f}",
    "-i", "anoisesrc=color=pink:amplitude=0.0055:sample_rate=48000",
])
filter_parts.append(
    f"[{amb_idx}:a]highpass=f=110,lowpass=f=760,volume=0.25,afade=t=in:st=0:d=0.6,afade=t=out:st={max(0, total_dur - 1.0):.2f}:d=1.0[amb]"
)

# Soft subtle chapter transition chimes between major Babak beats
cues = []
for scene_id, freq in [("2", 440), ("6", 494), ("9", 392), ("11", 523)]:
    sc = tl["scenes"].get(scene_id)
    if sc:
        cues.append((max(0.0, sc["startSec"] - 0.35), freq))

cue_labels = []
for c_i, (t_sec, freq) in enumerate(cues):
    in_idx = amb_idx + 1 + c_i
    ms = int(round(t_sec * 1000))
    cmd.extend(["-f", "lavfi", "-t", "0.22", "-i", f"sine=frequency={freq}:sample_rate=48000"])
    lbl = f"cue{c_i}"
    filter_parts.append(
        f"[{in_idx}:a]volume=0.028,afade=t=in:st=0:d=0.015,afade=t=out:st=0.06:d=0.15,adelay={ms}|{ms}[{lbl}]"
    )
    filter_parts.append(f"[{lbl}]aformat=channel_layouts=stereo[{lbl}_st]")
    cue_labels.append(f"[{lbl}_st]")

speech_mix = "".join(labels) + f"amix=inputs={len(lines)}:duration=longest:normalize=0[speech_mono]"
filter_parts.append(speech_mix)
filter_parts.append("[speech_mono]aformat=channel_layouts=stereo[speech]")
filter_parts.append("[amb]aformat=channel_layouts=stereo[amb_st]")

all_streams = ["[speech]", "[amb_st]"] + cue_labels
filter_parts.append(
    "".join(all_streams) + f"amix=inputs={len(all_streams)}:duration=longest:normalize=0,alimiter=limit=0.86:attack=5:release=60[outa]"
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
print(f"Built Episode 3 master_audio.wav ({total_dur:.2f}s) successfully.")
