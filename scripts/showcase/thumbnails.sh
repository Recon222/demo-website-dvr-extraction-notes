#!/usr/bin/env bash
# Make the small stills the wall and the multi-view use, one per poster.
#   scripts/showcase/thumbnails.sh
# Run it after adding or replacing a poster in public/showcase/screens.
set -euo pipefail
cd "$(dirname "$0")/../../public/showcase/screens"
mkdir -p thumbs
for poster in *.webp; do
  ffmpeg -loglevel error -y -i "$poster" -vf "scale=300:-2" -c:v libwebp -quality 74 "thumbs/$poster"
done
du -ch thumbs/*.webp | tail -1
