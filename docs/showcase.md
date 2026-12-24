# DVREN · The Teardown (concept/playback)

This branch replaces the Calibrator homepage. `/` and `/prototype` render
`components/showcase/Showcase.tsx`. The live demo, beta, roadmap, privacy and features pages keep
their own routes. The concept, its numbers and its known gaps are in
[`docs/concepts/playback/CONCEPT.md`](./concepts/playback/CONCEPT.md).

## Preview

`pnpm install --frozen-lockfile`, then `pnpm dev` and open http://localhost:3000/. For a
production check run `pnpm build` and `pnpm start`. `/#features` starts the tour, `/#<slug>` lands
on any act (`act-on-scene`) or chapter (`time-calibration`), and `/?features=final` shows only the
eleven features the site already had.

## Where things live

| | |
|---|---|
| `feature-catalog.json`, `catalog.ts` | Acts and chapters. The JSON is a copy of the shared catalog. |
| `timeline.ts` | The page as a recording: stops, holds, transits, and the lens state along them. |
| `Showcase.tsx`, `playback.css` | The stage, the scroll engine (GSAP ScrollTrigger) and every layout. |
| `Phone.tsx` | The handset, the walkthrough and the chapter screens. |
| `Rail.tsx`, `IndexSheet.tsx` | The playback rail and the index of every chapter. |
| `lens/` | The 3D lens: scene, materials, pose math and the store the scroll writes to. |
| `recordings.ts` | Finds clips at page generation. |
| `scripts/lens/` | The Blender script that generates the lens model. |
| `scripts/showcase/capture.mjs` | Lens stills, preview frames, render statistics. |

## Adding phone recordings

Save a portrait, silent H.264 recording of the whole app screen, with no device frame, as
`public/showcase/screens/<slug>.mp4`, and its first frame as `public/showcase/screens/<slug>.webp`.
The hero uses `walkthrough.mp4` and `walkthrough.webp` in the same folder. A file there wins over
the bundled sample of the same name in `public/showcase/samples/`. A chapter with no clip shows
its poster. Restart the dev server or rebuild after adding clips: the lookup runs at page
generation. MP4 files are git-ignored; stage an approved one with `git add -f`.

A feature that has a poster of its own should be removed from the `BORROWED` map in `catalog.ts`.

Narration files remain in `public/showcase/audio` but this concept does not play them.
