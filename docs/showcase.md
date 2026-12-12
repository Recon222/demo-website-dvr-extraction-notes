# DVREN · Night Shift

This branch replaces the homepage and preserves the original `/prototype` entry point. Both use `components/showcase/Showcase.tsx`. The live demo, beta, roadmap and privacy pages have their own routes. The old scroll experiment in `components/prototype` is unused.

## Preview

Run `pnpm install --frozen-lockfile` and `pnpm dev`, then open [the homepage](http://localhost:3000/). For a production check run `pnpm build` followed by `pnpm start`. Use `/#features` to start the tour or `/#time-calibration` to jump directly to the clock example.

Scroll through one fictional case from a rainy parking lot to the final handoff. Use Chapters to jump or select the phone for a closer look. Change the chapter copy in `story.ts` and the opening scene in `Night.tsx`.

## Screens and recordings

The committed WebP screens are a mix of simulator captures, demo views with sample data and illustrative stills. The opening artwork was generated for this concept. No real case material is required.

1. To change a poster, replace the matching file in `public/showcase/screens/`. Preserve the portrait crop (about 603 by 1311).
2. For a moving preview add a silent, portrait H.264 MP4 such as `public/showcase/screens/map.mp4` and rebuild. A dedicated file takes priority over the first available recording listed for that feature in `lib/content/features.ts`. MP4 files are ignored by Git, so supply them in the build environment as well.
3. Check the chapter and enlarged view. The phone plays a short muted preview with motion enabled. Visitors can use the enlarged player for the full clip. Missing files leave the poster in place.

The phone screens are for inspection. The interactive app is available at `/demo`.

## Replace the walkthrough

The included MP3s are synthetic draft narration (Kokoro, am_michael). Playback starts only after the visitor opts in. One audio element follows the selected chapter, waiting for scrolling to settle. The transcript remains available without sound.

1. Replace `public/showcase/audio/<slug>.mp3` with the new recording, preserving the name. The opening is `intro.mp3`.
2. Match its transcript in `components/showcase/narration.json`.
3. With FFmpeg available on the path, run `node scripts/showcase/waveforms.mjs` from the project root to regenerate `components/showcase/waveforms.json`. FFmpeg is only used for this authoring step.
4. Verify play, pause, seek, transcript, rapid chapter changes and narration off. Commit the changed MP3, transcript and waveforms together.
