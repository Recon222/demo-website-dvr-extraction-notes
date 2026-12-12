# DVREN · Field Guide

This branch replaces the homepage and preserves the original `/prototype` entry point. Both use `components/showcase/Showcase.tsx`. The live demo, beta, roadmap and privacy pages have their own routes. The old scroll experiment in `components/prototype` is unused.

## Preview

Run `pnpm install --frozen-lockfile` and `pnpm dev`, then open [the homepage](http://localhost:3000/). For a production check run `pnpm build` followed by `pnpm start`. Use `/#features` to start the tour or `/#time-calibration` to jump directly to the clock example.

Open the guide and follow the numbered route. Each stop pairs a field task with its screen. Select a stop or use the index to jump ahead. Select the phone for an enlarged screen and more detail. Change the chapter copy in `guide.ts` and printed inserts in `Atlas.tsx`.

## Screens and recordings

The committed WebP screens are a mix of simulator captures, demo views with sample data and illustrative stills. The opening artwork was generated for this concept. No real case material is required.

1. To change a poster, replace the matching file in `public/showcase/screens/`. Preserve the portrait crop (about 603 by 1311).
2. For a moving preview add a silent, portrait H.264 MP4 such as `public/showcase/screens/map.mp4` and rebuild. A dedicated file takes priority over the first available recording listed for that feature in `lib/content/features.ts`. MP4 files are ignored by Git, so supply them in the build environment as well.
3. Check the chapter and enlarged view. The phone plays a short muted preview with motion enabled. Visitors can use the enlarged player for the full clip. Missing files leave the poster in place.

The phone screens are for inspection. The interactive app is available at `/demo`.
