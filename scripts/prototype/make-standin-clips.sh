#!/bin/bash
# PROTOTYPE ONLY. Builds stand-in clips for the scroll-phone prototype from real
# simulator screenshots in the phone repo (read-only). Real screen recordings replace
# these: drop them at the `media` paths in lib/content/features.ts and the prototype
# picks them up instead. *.mp4 is gitignored, so re-run this after a fresh checkout.
set -euo pipefail
cd "$(dirname "$0")/../.."
PHONE="../DVR-Extraction-Notes-ReactNative/docs/plans"
M="$PHONE/manual-coordinate-entry/simulator-evidence"
T="$PHONE/manual-coordinate-entry/simulator-evidence-token-recheck"
W="$PHONE/wipe-coordinates/sim-evidence"
OUT="public/prototype/clips"
mkdir -p "$OUT"

# clip <name> <img1> <img2> <img3>: three held frames, cross-faded, looping back to the first.
clip() {
  local name="$1" a="$2" b="$3" c="$4"
  local S="scale=630:1368:flags=lanczos,setsar=1,fps=30,format=yuv420p"
  ffmpeg -v error -y \
    -loop 1 -t 2.8 -i "$a" -loop 1 -t 2.8 -i "$b" -loop 1 -t 2.8 -i "$c" -loop 1 -t 1.2 -i "$a" \
    -filter_complex "[0:v]$S[a];[1:v]$S[b];[2:v]$S[c];[3:v]$S[d];\
[a][b]xfade=transition=slideleft:duration=0.45:offset=2.35[ab];\
[ab][c]xfade=transition=slideleft:duration=0.45:offset=4.7[abc];\
[abc][d]xfade=transition=fade:duration=0.45:offset=7.05[v]" \
    -map "[v]" -c:v libx264 -crf 20 -preset slow -g 30 -movflags +faststart -an "$OUT/$name.mp4"
  ffmpeg -v error -y -i "$a" -vf "scale=630:1368:flags=lanczos" -q:v 3 "$OUT/$name.jpg"
  echo "built $name"
}

clip hero     "public/demos/home/walkthrough.webp" "$W/06-map-incident-pin-before-wipe.png" "$M/08-camera-apple-equal-gps-point.png"
clip cases    "$M/01-google-newcase-focused.png" "$M/04-edit-first-tap.png" "$T/05-cancel-gps-own-address-result.png"
clip import   "$W/19-geocoded-no-accuracy-after-reopen.png" "$T/06-collapse-new-point-lookup-off.png" "$T/01-live-reverse-success.png"
clip location "$T/13-map-with-working-token.png" "$W/06-map-incident-pin-before-wipe.png" "$W/07-map-after-wipe-from-edit-incident-location.png"
clip cameras  "$M/08-camera-apple-equal-gps-point.png" "$M/09-camera-b-apple-manual-dark.png" "$M/22-final-camera-dark.png"
clip capture  "$W/03-camera-row-402.png" "$M/06-camera-manual-dark.png" "$W/01-new-case-incident-chip-and-wipe-402.png"
