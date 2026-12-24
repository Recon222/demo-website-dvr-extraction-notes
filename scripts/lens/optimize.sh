#!/usr/bin/env bash
# Raw GLB -> web GLB in scripts/lens/build/, then (with --publish) verify it
# and copy it with its contract to public/showcase/lens/.
#
# Order matters: weld/prune, WebP textures, then meshopt last (every other
# gltf-transform command would decode it again).  Scene-graph passes (flatten,
# join, instance, simplify) are deliberately not run: node names, one node per
# part and the triangle counts are the contract.
set -euo pipefail
cd "$(dirname "$0")/../.."
BUILD=scripts/lens/build
PUBLIC=public/showcase/lens
RAW=$BUILD/lens.raw.glb
OUT=$BUILD/lens.glb
TMP=$(mktemp -d)
GT="pnpm dlx @gltf-transform/cli@4.5.1"
$GT dedup "$RAW" "$TMP/1.glb"
$GT weld "$TMP/1.glb" "$TMP/2.glb"
$GT prune "$TMP/2.glb" "$TMP/3.glb" --keep-attributes false
$GT webp "$TMP/3.glb" "$TMP/4.glb" --quality "${WEBP_QUALITY:-85}"
# 10-bit normals: 8-bit ones band in the highlights of the turned and painted surfaces.
$GT meshopt "$TMP/4.glb" "$OUT" --level high --quantize-position 14 --quantize-normal 10 --quantize-texcoord 14
rm -rf "$TMP"
$GT validate "$OUT"
ls -l "$OUT"
if [ "${1:-}" = "--publish" ]; then
  node scripts/lens/verify_glb.mjs "$BUILD"
  mkdir -p "$PUBLIC"
  cp "$OUT" "$PUBLIC/lens.glb"
  cp "$BUILD/parts.json" "$PUBLIC/parts.json"
  echo "published to $PUBLIC"
fi
