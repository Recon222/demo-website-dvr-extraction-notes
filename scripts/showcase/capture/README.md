# Showcase capture

Records the app footage the homepage phone plays: one walkthrough and one clip per feature, headless
and repeatable. Run it again whenever the UI changes.

```sh
pnpm showcase:capture                # build, serve, record, cut. About 15 minutes.
pnpm showcase:capture --skip-build   # reuse the current .next build
pnpm showcase:capture --edit-only    # re-cut from the masters already in .capture/
pnpm showcase:capture --draft        # 1x frames, to check pacing in about 2 minutes
pnpm showcase:capture --app-dir <dir> # also record the real app (see tools/app-capture/README.md)
```

Needs Node, pnpm, ffmpeg and Playwright's Chromium. No API key is required: address search, the
import model and the rest are answered locally (see `routes.mjs`).

There are two sources. The **demo** is this site's `/demo`. The **app** is the React Native app's own
web export, set up by `tools/app-capture/setup.sh`; it is the accurate, current UI and is used for
every clip that has an `app` cut in `clips.mjs` when `--app-dir` is given.

The map: with a Mapbox public token in the environment or in `.env.local`
(`NEXT_PUBLIC_MAPBOX_TOKEN`) it is recorded on live satellite tiles. Without one a drawn fictional
town stands in, the demo is built with a placeholder token, and you should run `pnpm build` again
before deploying from the same checkout. Never commit a token.

## What it writes

- `public/showcase/screens/walkthrough.mp4` and `<slug>.mp4` at 720x1566, the default rendition, sized
  for the handset on the page (310 to 480 CSS px wide). Each has a `.webp` poster (804x1748).
- `public/showcase/screens/hd/<same name>.mp4` at 1080x2348, for the enlarged phone view. Both
  renditions are encoded from the same recorded frames, not one from the other.
- MP4s are git-ignored: stage them with `git add -f <path>`.
- `docs/concepts/v2/capture/EDL.md`: cut points, durations, sizes and the list of what is stubbed.
- `.capture/` (git-ignored): the near-lossless segment masters (`masters/` for the demo, `app-masters/`
  for the app), `segments.json` with every mark,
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
| `mapbox-token.mjs` | Finds a token for live map tiles, if the machine has one. |
| `fixtures/` | The fictional job, town, request PDF and camera frame. |

Time is stepped, not real. JS timers and `Date` run on Playwright's clock and every CSS animation is
paused and seeked by one frame per screenshot, so a slow machine produces the same footage as a fast
one. Frames are rasterised at exactly 1080 px wide, so the hd rendition is not resampled at all and
the default one is scaled down once.

## Changing the footage

- Different taps or pacing: edit `demo-job.mjs`. A segment calls `take()` when its first frame is on
  screen, and `rig.mark('name')` wherever the edit may want to cut.
- Different cuts, a new clip, a new slug: edit `clips.mjs`, then `pnpm showcase:capture --edit-only`.
- Record only some segments while iterating:
  `node scripts/showcase/capture/record.mjs --base-url http://localhost:3217 --only map,export --draft`
  (the other segments still run, off camera, to build the app state).
- Different data: `fixtures/job.mjs`. Keep it fictional. The repository is public.
