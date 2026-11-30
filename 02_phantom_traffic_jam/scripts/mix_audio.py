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

# Find Beat 2 start for soft distant car horn cue in the gap before/under Leo
leo_line = next((l for l in lines if l["id"] == "line_02_leo"), None)
horn_ms = int(round(((leo_line["startSec"] - 0.15) if leo_line else 3.6) * 1000))
beat3_line = next((l for l in lines if l["id"] == "line_04a_wave"), None)
pulse1_ms = int(round(((beat3_line["startSec"] + 0.35) if beat3_line else 11.2) * 1000))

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

# Subtle distant avenue traffic air bed (soft low-frequency warmth, zero harsh hiss)
amb_idx = len(lines)
cmd.extend([
    "-f", "lavfi", "-t", f"{total_dur:.2f}",
    "-i", "anoisesrc=color=pink:amplitude=0.007:sample_rate=48000",
])
filter_parts.append(
    f"[{amb_idx}:a]highpass=f=120,lowpass=f=900,volume=0.28,afade=t=in:st=0:d=0.4,afade=t=out:st={max(0, total_dur - 0.6):.2f}:d=0.6[amb]"
)

# Soft distant double-beep car horn at Beat 2 transition (low volume, non-intrusive)
horn_idx = amb_idx + 1
cmd.extend([
    "-f", "lavfi", "-t", "0.34",
    "-i", "sine=frequency=440:sample_rate=48000",
])
filter_parts.append(
    f"[{horn_idx}:a]volume='if(lt(t,0.11),0.045,if(lt(t,0.19),0.0,0.045))':eval=frame,bandpass=f=480:w=220,afade=t=in:st=0:d=0.015,afade=t=out:st=0.29:d=0.04,adelay={horn_ms}|{horn_ms}[horn]"
)

# Subtle clean brake-tap pulse at t=220ms and Beat 3 domino start
tap_idx = amb_idx + 2
cmd.extend([
    "-f", "lavfi", "-t", "0.14",
    "-i", "sine=frequency=680:sample_rate=48000",
])
filter_parts.append(
    f"[{tap_idx}:a]volume=0.04,afade=t=in:st=0:d=0.008,afade=t=out:st=0.04:d=0.09,adelay=200|200[tap1]"
)

tap2_idx = amb_idx + 3
cmd.extend([
    "-f", "lavfi", "-t", "0.14",
    "-i", "sine=frequency=520:sample_rate=48000",
])
filter_parts.append(
    f"[{tap2_idx}:a]volume=0.035,afade=t=in:st=0:d=0.008,afade=t=out:st=0.04:d=0.09,adelay={pulse1_ms}|{pulse1_ms}[tap2]"
)

speech_mix = "".join(labels) + f"amix=inputs={len(lines)}:duration=longest:normalize=0[speech_mono]"
filter_parts.append(speech_mix)
filter_parts.append("[speech_mono]aformat=channel_layouts=stereo[speech]")
filter_parts.append("[amb]aformat=channel_layouts=stereo[amb_st]")
filter_parts.append("[horn]aformat=channel_layouts=stereo[horn_st]")
filter_parts.append("[tap1]aformat=channel_layouts=stereo[tap1_st]")
filter_parts.append("[tap2]aformat=channel_layouts=stereo[tap2_st]")
filter_parts.append(
    "[speech][amb_st][horn_st][tap1_st][tap2_st]amix=inputs=5:duration=longest:normalize=0,alimiter=limit=0.86:attack=5:release=60[outa]"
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
print("Built Episode 2 master_audio.wav successfully.")
