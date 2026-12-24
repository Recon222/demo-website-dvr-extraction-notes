#!/usr/bin/env bash
# Re-encode the full-resolution walkthrough for the landing handset, which is
# about 310 px wide on a desktop. 720 px covers a 2x screen.
#   scripts/showcase/web-walkthrough.sh path/to/original-walkthrough.mp4
# The edit is untouched: same frames, same first frame, same loop point.
set -euo pipefail
cd "$(dirname "$0")/../.."
src=${1:?path to the full-resolution walkthrough}
out=public/showcase/screens/walkthrough.mp4
tmp=$(mktemp --suffix=.mp4)
ffmpeg -loglevel error -y -i "$src" -an -vf "scale=720:-2" -c:v libx264 -preset slow -crf 27 -pix_fmt yuv420p -movflags +faststart "$tmp"
mv "$tmp" "$out"
ffmpeg -loglevel error -y -i "$out" -frames:v 1 -c:v libwebp -quality 82 public/showcase/screens/walkthrough.webp
ls -l "$out" public/showcase/screens/walkthrough.webp
