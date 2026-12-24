# DVREN · The Calibrator

This branch replaces the homepage and preserves the original `/prototype` entry point. Both use `components/showcase/Showcase.tsx`. The live demo, beta, roadmap and privacy pages have their own routes. The old scroll experiment in `components/prototype` is unused.

## Preview

Run `pnpm install --frozen-lockfile` and `pnpm dev`, then open [the homepage](http://localhost:3000/). For a production check run `pnpm build` followed by `pnpm start`. Use `/#features` to start the tour or `/#time-calibration` to jump directly to the clock example.

Scroll to carry the two clock readings into the phone. Press either side of the rocker to change the view for that feature. Select the phone to inspect its screen. The Features menu also offers a static reading mode. Change copy and paired screens in `chapters.ts`.

## Adding your own phone recordings

The recordings in `public/showcase/screens/` are generated, not hand-captured: one walkthrough for the landing phone and one clip per feature, recorded headlessly from the app's own UI. To re-record after the app changes, see `scripts/showcase/capture/README.md` (`pnpm showcase:capture`). What each clip shows and what is stubbed is in `docs/concepts/v2/capture/EDL.md`. The steps below still work for dropping in a single clip by hand.

Tap **Listen** once to enable the walkthrough. Scroll to a feature and wait briefly for the scroll to settle. Its primary view starts the silent video and the separate narration together. Tapping the phone, zooming in and closing the inspection keep both players mounted. The secondary rocker view is a still. With reduced motion or Static view on, video playback is manual in the enlarged phone.

The repository includes three short, silent examples recorded from the web demo with fictional data. Cases & locations, Notes wizard and Time offset use these examples until you supply your own. All eleven chapters have narration. The remaining screens show the existing posters until you add their recordings.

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

The introduction, clock preview and closing invitation use `start.mp3`, `calibration.mp3` and `try-dvren.mp3`. The included narration is synthetic (Kokoro, am_michael). When replacing a voice clip, update its text in `components/showcase/narration.json` and run `node scripts/showcase/waveforms.mjs` to refresh the waveform. Align the start of both tracks. A shorter video holds its last frame while the narration finishes.

### Verify and ship

1. Restart the development server or rebuild after adding or replacing clips. Check the primary view, for example `/#cases-locations`.
2. Enable narration, enlarge mid-clip, zoom in, close and rotate the device. Watch for any resets. Check quick scrolling, pause, replay, the transcript and the Audio off control in the three-dot menu.
3. Make the new recordings available in the build and deployment environments. The repository ignores owner MP4s by default. To deliberately include one in this public repository, stage the specific approved file with `git add -f public/showcase/screens/cases-locations.mp4` before committing. Keep any raw MOV captures outside the site.

The header uses the DVREN app icon from `assets/icon.png`. The screen posters combine simulator captures, demo views and illustrative stills. The opening artwork was generated for this concept. The interactive app remains at `/demo`.
