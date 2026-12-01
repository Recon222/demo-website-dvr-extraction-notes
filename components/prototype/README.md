# Prototype: one-scroll site with a pinned 3D phone

Throwaway. Lives on `prototype/scroll-phone`; never merge it. Fold the decision into the
real redesign, rewritten properly (this code has no tests and little error handling).

**Question.** Does a single pinned 3D phone, playing each feature's screen recording as
its copy lands, make the marketing site work as one long scroll from hero to beta call,
with a side rail in place of the Features tab and per-feature pages?

**Verdict.** Not recorded yet: the owner has to scroll it.

## Run it

```bash
./scripts/prototype/make-standin-clips.sh   # once per checkout: *.mp4 is gitignored
pnpm dev                                    # then open /prototype
```

- `/prototype` picks the mode itself. `?mode=static` forces what reduced-motion and
  no-WebGL visitors get (no canvas, the CSS phone inline); `?mode=3d` forces the full thing.
- Deep links work: `/prototype#time-calibration`.

## What is real and what is a stand-in

- **Copy and order** come from `lib/content/features.ts`, untouched. Rows still titled
  "Section pending" are left off the scroll.
- **Footage is stand-in.** The owner's recordings are not on this machine, so the clips are
  cross-fades of real simulator screenshots from the phone repo. A real recording placed at
  a row's `media` path replaces its stand-in with no code change.
- **The phone body is built in code**: a generic handset in iPhone Air proportions, not an
  iPhone (Apple's marketing guidelines forbid 3D renderings of its products). The screen is
  its own mesh at 1260:2736 with 0..1 UVs, so a Blender-built or purchased body can replace
  it without touching the video code.

## Files

- `story.ts`: flattens the catalog into beats and picks each beat's clip (server-safe).
- `stage.ts`: the mutable state the page and the WebGL scene share.
- `phone-scene.tsx`: the phone, its lighting, the scan reveal, the channel-switch shader.
- `scroll-story.tsx` + `prototype.css`: the page, the rail, the fallback mode.
