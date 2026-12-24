#!/usr/bin/env bash
# Builds the React Native app for the web in a scratch clone, ready for capture.
#
#   tools/app-capture/setup.sh <scratch dir> [app repo or clone URL] [commit]
#
# The app repository is only read: this clones it into <scratch dir>, adds the web runtime
# packages, copies the stand-ins in overlay/ and applies app-web.patch there. Nothing is ever
# committed or pushed to the app repository. Re-run after the app changes; if the patch no
# longer applies, redo its small hunks by hand in the clone and regenerate it with
# `git diff -- src > app-web.patch`.
set -euo pipefail

here="$(cd "$(dirname "$0")" && pwd)"
scratch="${1:?usage: setup.sh <scratch dir> [app repo] [commit]}"
repo="${2:-https://github.com/Recon222/DVR-Extraction-Notes-ReactNative}"
commit="${3:-}"

if [ ! -d "$scratch/.git" ]; then
  git clone "$repo" "$scratch"
fi
cd "$scratch"
if [ -n "$commit" ]; then git checkout --quiet "$commit"; fi
echo "app at $(git rev-parse --short HEAD)"

# The stock install, then the three packages Expo needs to target the web.
npm ci
npx expo install react-dom react-native-web @expo/metro-runtime
# mapbox-gl backs the map stand-in (overlay/web-stubs/rnmapbox-maps.js). Not saved to package.json.
npm install --no-save mapbox-gl@3.15.0

# Stand-ins for the native-only pieces, and the patched source lines.
cp -R "$here/overlay/." .
git apply --check "$here/app-web.patch" 2>/dev/null && git apply "$here/app-web.patch" || echo "app-web.patch is already applied or needs a refresh (see the header of this script)"

# A placeholder token goes into the bundle. A real one, if the machine has it, is handed to the
# map at capture time instead, so it is never written into the export.
EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN=pk.capture-stub CI=1 npx expo export -p web
echo "web export ready in $scratch/dist"
