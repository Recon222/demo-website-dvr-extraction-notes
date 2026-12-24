#!/usr/bin/env bash
# Compress the Blender export into what the site ships.
#   tools/camera/optimize.sh
# Needs network access for `pnpm dlx` and ffmpeg with libwebp on the path.
set -euo pipefail
cd "$(dirname "$0")/../.."
out=${CAMERA_OUT:-public/showcase/camera}
mkdir -p "$out"
# Materials are assigned by name in three.js, so nothing may be joined across
# names, and no triangle is dropped: the silhouette is the knurling.
pnpm dlx @gltf-transform/cli@4 optimize tools/camera/out/camera.raw.glb "$out/camera.glb" \
  --compress meshopt --simplify false --join false --flatten false --instance false --palette false --prune false
ffmpeg -loglevel error -y -i tools/camera/out/camera-ao.png -pix_fmt gray -c:v libwebp -quality 82 "$out/camera-ao.webp"
ls -l "$out"
