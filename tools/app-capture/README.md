# App capture: the real app in a headless browser

Records showcase footage from the React Native app itself
(`Recon222/DVR-Extraction-Notes-ReactNative`) instead of this site's `/demo`. The app is built for the
web with Expo in a scratch clone, served locally and driven by the same stepped-time recorder as the
demo footage (`scripts/showcase/capture/`). The app repository is read-only here: nothing is committed
or pushed to it.

```sh
tools/app-capture/setup.sh ~/app-capture-scratch         # clone, install, patch, export (about 5 minutes)
pnpm showcase:capture --app-dir ~/app-capture-scratch    # record app + demo, cut everything
```

Each file comes out in two renditions: `public/showcase/screens/<name>.mp4` at 720x1566 for the handset
on the page, and `public/showcase/screens/hd/<name>.mp4` at 1080x2348 for the enlarged phone view.

Without `--app-dir` the capture command records the demo only, as before. With it, every clip that has
an `app` cut in `scripts/showcase/capture/clips.mjs` comes from the real app and the rest fall back to
the demo. `docs/concepts/v2/capture/EDL.md` records which clip came from where.

## Verdict (app at `d328dac`, Expo SDK 57)

Works. The app builds with `expo export -p web` and runs in headless Chromium. These record from the
real UI: case list and New Case, request import (log and review), Add Location with GPS, the wizard and
its step menu, Time Offset with the NTP panel, DVR clock capture and its result, DVR Information with
retention, Cameras, media capture and review, notes, completion and the report preview, the dashboard,
the case map, Settings (Media Capture, Location, Time Sync, Form Fields, Export Security, Security,
the first step of agency cloud setup) and the Export tab.

Not from the app:

- **Media library and media document.** The library opens and lists files, but its photo tiles do not
  load their images in the web build (the stand-in file system and `expo-image` do not meet there).
  This is the first thing to fix next.
- **Splash video and lock screen**, archive creation, the share sheet, video and audio capture.
- **Anything that needs a live agency cloud**: joining devices, users, the connected sync state.

## What is the app and what is not

The app's screens, navigation, forms, validation, SQLite database, notes and report generation run
unmodified. Around them the harness supplies what a browser lacks:

| Piece | Stand-in | File |
| --- | --- | --- |
| iOS status bar, Dynamic Island, home indicator, safe areas | Drawn overlay, CDP safe-area insets | `app-stage.mjs` |
| App fonts (Barlow Semi Condensed, Share Tech Mono) | `@font-face` from the app's own `assets/fonts` | `app-stage.mjs` |
| `Alert.alert` (empty on web) | iOS-style alert drawn in the page | `overlay/web-stubs/rnw-alert.js` |
| Keychain | `localStorage` | `overlay/web-stubs/expo-secure-store.js` |
| File system (legacy and object API) | In-memory tree that maps saved media back to blob URLs | `overlay/web-stubs/expo-file-system-legacy.js` |
| SQLCipher check | Skipped on web (patch) | `app-web.patch` |
| Document picker, PDF text, on-device model | Canned fictional request and reply | `overlay/web-stubs/expo-document-picker.js`, `expo-pdf-text-extract.js`, patch |
| NTP over UDP | Replies stamped with the page clock | `overlay/web-stubs/react-native-udp.js` |
| Camera (expo-camera, VisionCamera) | A drawn still on a canvas stream | `app-stage.mjs`, `overlay/web-stubs/vision-camera.js` |
| ML Kit OCR | Returns the clock text on that still | `overlay/web-stubs/mlkit-text-recognition.js` |
| WebView | iframe with the same HTML | `overlay/web-stubs/react-native-webview.js` |
| Face ID | Always available, always approves | `overlay/web-stubs/expo-local-authentication.js` |
| `@rnmapbox/maps` | The part the app uses, on mapbox-gl | `overlay/web-stubs/rnmapbox-maps.js` |
| Date picker | The app's iOS calendar sheet, enabled on web (patch) | `app-web.patch` |
| Mapbox search, time API | Local answers | `scripts/showcase/capture/routes.mjs`, `app-stage.mjs` |
| Error reporting | Requests to Sentry are blocked | `app-stage.mjs` |

`overlay/metro.config.js` maps each native package to its stand-in for the web bundle only.
`app-web.patch` is a handful of small hunks: the SQLCipher check, iOS header padding, the date picker's
platform check, and the two seams that take capture fixtures (the model reply and the clock photo).

## The map and the Mapbox token

With a Mapbox public token on the machine the map is recorded on live satellite tiles, as the app
shows it. Put it in the environment or in the git-ignored `.env.local` at the repository root:

```sh
NEXT_PUBLIC_MAPBOX_TOKEN=pk....
```

It is read at capture time and handed to the map in the page. It is never written into the app's
bundle, the EDL or any committed file, and GitHub push protection rejects a push that contains one.
Without a token the map shows a drawn fictional town instead and the job's coordinates move to open
water (see `scripts/showcase/capture/fixtures/geo.mjs`).

## Files

| File | Job |
| --- | --- |
| `setup.sh` | Clone, install, overlay, patch, `expo export -p web`. |
| `serve.mjs` | Static server for the export with single-page fallback. |
| `app-stage.mjs` | Opens the app for the recorder and supplies the pieces above. |
| `app-job.mjs` | The scripted job: taps, typing and marks, segment by segment. |
| `app-web.patch`, `overlay/` | Everything that is copied into or applied to the scratch clone. |

## When the app changes

1. `git -C <scratch> pull`, then `tools/app-capture/setup.sh <scratch>` again.
2. If the patch no longer applies, redo its hunks in the clone and run
   `git -C <scratch> diff -- src > tools/app-capture/app-web.patch`.
3. Check pacing with a draft:
   `node scripts/showcase/capture/record.mjs --job app --app-dir <scratch> --draft --work /tmp/draft`
   (start `node tools/app-capture/serve.mjs <scratch>/dist 3220` first). A step that cannot find its
   target writes `failure.png` in the work folder. The app's `testID`s are what `app-job.mjs` taps.
4. A new native module that has no web build needs a stand-in in `overlay/web-stubs/` and a line in
   `overlay/metro.config.js`.
