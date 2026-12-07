#!/usr/bin/env bash
set -euo pipefail

EP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
FRAMES="$EP_DIR/output/frames"
AUDIO="$EP_DIR/output/master_audio.wav"
OUT="$EP_DIR/17_rear_window_lines.mp4"

if [ ! -d "$FRAMES" ]; then
  echo "No frames in $FRAMES — run render_episode.mjs first" >&2
  exit 1
fi

ffmpeg -y -v warning \
  -framerate 30 -i "$FRAMES/frame_%05d.jpg" \
  -i "$AUDIO" \
  -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p \
  -profile:v high -level 4.0 -r 30 \
  -c:a aac -b:a 192k -ar 48000 \
  -shortest -movflags +faststart \
  "$OUT"

echo "Video: $OUT"
ffprobe -v error -show_entries format=duration,size -of default=nw=1 "$OUT"

# cover: the hook frame, with the same look as the video
ffmpeg -y -v warning -i "$FRAMES/frame_00045.jpg" \
  -vf "eq=contrast=1.06:saturation=1.1" -frames:v 1 -update 1 -q:v 3 "$EP_DIR/cover_1080p.jpg"
echo "Cover: $EP_DIR/cover_1080p.jpg"
