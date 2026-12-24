#!/usr/bin/env bash
# Re-encode feature clips for the handset, which is about 310 px wide on a
# desktop: 720 px covers a 2x screen. Clips already at or under 720 px wide are
# left alone, so it is safe to run again after adding new ones.
#   scripts/showcase/web-clips.sh
set -euo pipefail
cd "$(dirname "$0")/../../public/showcase/screens"
for clip in *.mp4; do
  width=$(ffprobe -v error -select_streams v:0 -show_entries stream=width -of csv=p=0 "$clip")
  if [ "$width" -le 720 ]; then continue; fi
  tmp=$(mktemp --suffix=.mp4)
  ffmpeg -loglevel error -y -i "$clip" -an -vf "scale=720:-2" -c:v libx264 -preset slow -crf 27 -pix_fmt yuv420p -movflags +faststart "$tmp"
  mv "$tmp" "$clip"
  chmod 644 "$clip"
done
du -ch ./*.mp4 | tail -1
