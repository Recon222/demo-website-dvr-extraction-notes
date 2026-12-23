# DVREN · The Watch

This branch replaces the homepage and keeps `/prototype`. Both render `components/showcase/Showcase.tsx`: `/` with the current catalog, `/prototype` padded to 24 channels in five groups with marked placeholders. The live demo, beta, roadmap and privacy pages have their own routes. The concept, its numbers and its decisions are in `docs/concepts/housing/CONCEPT.md`.

## Preview

Run `pnpm install --frozen-lockfile` and `pnpm dev`, then open [the homepage](http://localhost:3000/). For a production check run `pnpm build` followed by `pnpm start`. Use `/#features` to start the tour, `/#time-calibration` to land on a channel, `/#channels` for the wall.

Scroll and the camera turns from you to the handset. Each group opens with its multi-view on the handset. Press either side of the rocker to change the view for a feature. Select the handset to inspect its screen. The Channels button opens the wall from anywhere and also offers a static reading mode. Change copy and paired screens in `chapters.ts`, and groups in `catalog.ts`.

## The camera

The model is generated, not drawn. `tools/camera/build_camera.py` builds it in headless Blender and bakes its ambient occlusion, `tools/camera/build_env.py` renders the studio light, `tools/camera/optimize.sh` compresses the result into `public/showcase/camera/`, and `tools/camera/posters.cjs` captures the three stills the page shows before the 3D chunk loads and whenever WebGL is unavailable. Materials and behaviour are in `components/showcase/camera/`. `/prototype/camera?pan=40&tilt=55&ir=1&zoom=1.2` shows any pose on its own. Add `?nowebgl` to any page to see the fallback.

## Adding your own phone recordings

The hero handset plays `public/showcase/screens/walkthrough.mp4` on a loop, with `walkthrough.webp` as its poster. The file in the repository is a stand-in joined from the three samples.

Tap **Listen** on a feature to enable its narration. Scroll to a feature and wait briefly for the scroll to settle. Its primary view starts the silent video and the separate narration together. Tapping the handset, zooming in and closing the inspection keep both players mounted. The secondary rocker view is a still. With reduced motion or Static view on, video playback is manual in the enlarged handset.

The repository includes three short, silent examples recorded from the web demo with fictional data. Cases & locations, Notes wizard and Time offset use these examples until you supply your own. All eleven features have narration. The remaining screens show the existing posters until you add their recordings.

### Prepare a chapter

Save a portrait recording with the complete app screen. Do not add a second phone frame. Use test data and remove personal notifications. The recording is served publicly when the site is deployed.

With FFmpeg on your path, run the following from the repository root, substituting the chapter name and input file. Existing output is protected unless you append `--replace`.

```sh
node scripts/showcase/prepare-recording.mjs cases-locations "Main Street.mov"
```

The script converts the capture to a silent H.264 MP4, with the video header first for fast startup. You can also copy a browser-compatible H.264 MP4 directly into `public/showcase/screens/`. The dedicated chapter file wins over an existing catalog video in `public/demos`, followed by the small samples in `public/showcase/samples/`. For a missing or unplayable file the screen falls back to its WebP poster.

### Match the filenames

| Feature | Video in `public/showcase/screens/` | Narration in `public/showcase/audio/` |
| --- | --- | --- |
| Cases & locations | cases-locations.mp4 | cases-locations.mp3 |
| Request import | import.mp4 | import.mp3 |
| Notes wizard | notes.mp4 | notes.mp3 |
| Location & GPS | location.mp4 | location.mp3 |
| Time offset | time-calibration.mp4 | time-calibration.mp3 |
| Media capture | evidence-capture.mp4 | evidence-capture.mp3 |
| Reports | reports.mp4 | reports.mp3 |
| Case map | map.mp4 | map.mp3 |
| Encrypted export | secure-export.mp4 | secure-export.mp3 |
| Settings | settings.mp4 | settings.mp3 |
| Security & privacy | on-device.mp4 | on-device.mp3 |

Only features are narrated. On any other stop the Listen control steps aside. The included narration is synthetic (Kokoro, am_michael). When replacing a voice clip, update its text in `components/showcase/narration.json` and run `node scripts/showcase/waveforms.mjs` to refresh the waveform. Align the start of both tracks. A shorter video holds its last frame while the narration finishes.

### Verify and ship

1. Restart the development server or rebuild after adding or replacing clips. Check the primary view, for example `/#cases-locations`.
2. Enable narration, enlarge mid-clip, zoom in, close and rotate the device. Watch for any resets. Check quick scrolling, pause, replay, the transcript and the Audio off control in the three-dot menu.
3. Make the new recordings available in the build and deployment environments. The repository ignores owner MP4s by default. To deliberately include one in this public repository, stage the specific approved file with `git add -f public/showcase/screens/cases-locations.mp4` before committing. Keep any raw MOV captures outside the site.

The header uses the DVREN app icon from `assets/icon.png`. The screen posters combine simulator captures, demo views and illustrative stills. The interactive app remains at `/demo`.
