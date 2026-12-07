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

amb_idx = len(lines)
cmd.extend([
    "-f", "lavfi", "-t", f"{total_dur:.2f}",
    "-i", "anoisesrc=color=pink:amplitude=0.005:sample_rate=48000",
])
filter_parts.append(
    f"[{amb_idx}:a]highpass=f=140,lowpass=f=1000,volume=0.24,"
    f"afade=t=in:st=0:d=0.4,afade=t=out:st={max(0, total_dur - 0.6):.2f}:d=0.6[amb]"
)
labels.append("[amb]")

out_path = os.path.join(OUT_DIR, "master_audio.wav")
filter_parts.append(
    "".join(labels) + f"amix=inputs={len(labels)}:normalize=0,"
    "alimiter=limit=0.94,aresample=48000[out]"
)

cmd.extend([
    "-filter_complex", ";".join(filter_parts),
    "-map", "[out]",
    "-ar", "48000", "-ac", "2",
    out_path,
])
subprocess.run(cmd, check=True)
print("Master audio:", out_path)
