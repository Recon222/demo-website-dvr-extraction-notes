# Showcase capture

Records the app footage the homepage phone plays: one walkthrough and one clip per feature, headless
and repeatable. Run it again whenever the UI changes.

```sh
pnpm showcase:capture                # build, serve, record, cut. About 15 minutes.
pnpm showcase:capture --skip-build   # reuse the current .next build
pnpm showcase:capture --edit-only    # re-cut from the masters already in .capture/
pnpm showcase:capture --draft        # 1x frames, to check pacing in about 2 minutes
```

Needs Node, pnpm, ffmpeg and Playwright's Chromium. No API keys: every outside request is answered
locally (see `routes.mjs`). The build it makes uses a placeholder Mapbox token, so run `pnpm build`
again before deploying from the same checkout.

## What it writes

- `public/showcase/screens/walkthrough.mp4` and `<slug>.mp4`, each with a `.webp` poster. MP4s are
  git-ignored: stage them with `git add -f <path>`.
- `docs/concepts/v2/capture/EDL.md`: cut points, durations, sizes and the list of what is stubbed.
- `.capture/` (git-ignored): the near-lossless segment masters, `segments.json` with every mark,
  and a `failure.png` if a step could not find its target.

## How it works

| File | Job |
| --- | --- |
| `capture.mjs` | The one command. Builds and serves the site, then runs the two steps below. |
| `record.mjs` | Drives the scripted job and writes one master per segment. |
| `edit.mjs` | Cuts clips, the walkthrough and posters from the masters, and writes the EDL. |
| `demo-job.mjs` | The script: what gets tapped and typed, in order, with named marks. |
| `clips.mjs` | The edit list: which segment and marks make each clip, and the caveats. |
| `rig.mjs` | Stepped-time recorder: fake clock, hand-seeked CSS animations, touch dot, eased scrolls. |
| `demo-stage.mjs` | Opens `/demo`, sizes the phone screen to 402x874 and hides demo-only notices. |
| `routes.mjs` | Local answers for Mapbox (style, glyphs, search, geocoding) and the import model. |
| `fixtures/` | The fictional job, town, request PDF and camera frame. |

Time is stepped, not real. JS timers and `Date` run on Playwright's clock and every CSS animation is
paused and seeked by one frame per screenshot, so a slow machine produces the same footage as a fast
one. Frames are rasterised at exactly 1080 px wide, so nothing is resampled.

## Changing the footage

- Different taps or pacing: edit `demo-job.mjs`. A segment calls `take()` when its first frame is on
  screen, and `rig.mark('name')` wherever the edit may want to cut.
- Different cuts, a new clip, a new slug: edit `clips.mjs`, then `pnpm showcase:capture --edit-only`.
- Record only some segments while iterating:
  `node scripts/showcase/capture/record.mjs --base-url http://localhost:3217 --only map,export --draft`
  (the other segments still run, off camera, to build the app state).
- Different data: `fixtures/job.mjs`. Keep it fictional. The repository is public.
