# The Varifocal

Homepage concept for DVREN, lane `concept/glass`, built on The Calibrator (`concept/calibrator` @ `51fe210`).

## Thesis

The lens is aimed at the phone. Scrolling looks through it. The phone is what the lens resolves.

The Calibrator put a machined dial behind the phone. The Varifocal replaces it with the part an
installer has actually held: a 2.8-12 mm CS-mount DC-iris varifocal CCTV lens, in real 3D. The lens
never turns. The visitor moves around it: behind it on landing, through it for the handoff, beside
its focus ring for the tour, and in front of its face at the close. One object, four views.

## How the lens shares the landing with the phone

An over-the-shoulder shot. The lens lies in the foreground at the bottom of the frame, seen from
the rear three-quarter, front pointing into the picture at the phone. The pose is computed from the
two boxes on screen, so the lens points at the phone at every viewport. From behind, every CCTV
tell is in view: chromed CS thread, rear element, the DC auto-iris pod with its pigtail and 4-pin
plug, a thumbscrew lock, the engraved `2.8-12mm 1:1.4`. Hero copy sits top left, the phone plays
the full walkthrough on the right, and nothing is in front of the phone screen.

Layering is what makes the handoff possible: the phone is DOM under a transparent canvas, and the
copy is DOM above it. The real phone is seen through the real lens.

## The handoff

1.1 viewports of scroll, a pure function of scroll position, the same in both directions.

1. The viewer arcs onto the axis behind the mount. The lens is now between the eye and the phone.
   In the rear element the phone's walkthrough appears small and upside down: what an installer
   sees holding a lens up to something. This is the signature frame. It is a live video texture of
   the same `<video>` element the phone is playing.
2. Push in. The miniature swells and dissolves; the viewer passes the rear element. Ahead, the
   two-blade DC iris is stopped down to its diamond and opens as the viewer reaches it.
3. Out through the front element toward the phone, which is soft while the viewer is inside the
   glass and sharp on exit. The clip changes from the walkthrough to the first feature at peak
   blur. The first group opener sets on the left.

No clocks, no travelling digits, no pan, no image-plane reveal.

## The tour

One optical verb per job.

| Verb | Job | How often |
| --- | --- | --- |
| Dolly | the handoff, and nothing else | once |
| Zoom | group change: the zoom ring turns one detent, an opener sets with the group's features | 4 or 5 times |
| Focus | feature change: the focus ring turns one notch, copy racks from soft to sharp line by line | once per feature |
| Iris | seen from inside, during the handoff only | once |

- The phone is pinned on the right for the whole tour. Clips crossfade over 0.5 s; the next clip
  is decoded ahead and keeps its decoder when it becomes current.
- **The progress control is the lens's own focus ring.** After the handoff the viewer rests beside
  the barrel. A sleeve on the focus ring is engraved with every stop (number and name for a
  feature, name and focal length in orange for a group) and turns one notch per stop under a fixed
  index mark, with the knurl and the lens body beside it. It is scrubbed by the scroll, so it shows
  exact position between stops. The same list is laid over it as links, row for row: it can be
  clicked, tabbed and read aloud, and it is what shows when WebGL is unavailable.
- Copy is switched at thresholds and resolves on its own clock (about 0.5 s, line by line), so
  type is whole wherever the wheel stops. No scroll snapping.
- Group openers follow the job (The request, On scene, Report and export, Team and cloud, Setup
  and security): part number, a
  two-line title, one line of copy, and the group's features as a ruled list of links. The phone
  stays visible and already shows the group's first clip.
- Beside the ring: count (`07 / 24`), previous and next keys, and a "Next part" skip.
- Left and right arrow keys step through stops. Deep links (`/#notes`, `/#features`,
  `/#group-on-site`) resolve on load.

Scroll budget: 1.1 viewports for the handoff, 0.4 from an opener to its first feature, 0.6 per
step, 1.1 for the close. At 24 features in five groups the page is 18.0 viewports and the first
feature is 1.5 viewports from the top. With today's catalog of 23 it is 17.4.

## The close

The viewer walks round to the front. This is the first time the face of the lens is shown: the
domed front glass in its stepped baffles, the printed name ring, the pod and plug behind. The two
actions swap emphasis (Join the beta is primary). A plain footer follows with a large cropped
wordmark.

## What changed from the Calibrator

Removed: the clock face, the travelling digits, the "Two minutes ahead" preview stop and its
narration, the photographic dial plate, the phone enlarge mode and the per-feature second view
(the new catalog has one view per feature).

Kept: DM Sans and DM Mono, `#09090b` / `#fafafa` / `#c5c5c7` / `#ff812f`, mono uppercase kickers,
two-line headlines, the pressed-key actions and rocker keys, tick and knurl materiality, the phone
on the right, deep links, arrow keys, narration.

New: a real 3D lens; the over-the-shoulder landing; the through-the-lens handoff; groups;
the focus-ring index; a type scale (display, title, body, mono) and an 8 px spacing scale as
custom properties; GSAP ScrollTrigger as the single scroll engine (plus SplitText for line
reveals and ScrollToPlugin for key and link jumps).

## Type and spacing

| Step | Size (1440x900 / 1280x720 / 390x844) | Line height | Tracking | Use |
| --- | --- | --- | --- | --- |
| Display | 76 / 68 / 41 px | 0.97 | -0.057em | hero headline, DM Sans 700 |
| Title | 79 / 68 / 35 px | 0.97 | -0.057em | feature and close headlines |
| Body | 20 / 18 / 16 px | 1.42 | -0.018em | copy, measure 23em |
| Mono | 13 / 11.5 / 11 px | 1.5 | 0.11em | kickers, counts, captions, DM Mono uppercase |

Spacing steps: 4, 8, 12, 16, 24, 32, 48, 64, 96 px. Page padding `clamp(24px, 5vw, 96px)`.
Copy column `min(41vw, 640px)`. Phone height `min(74svh, 48vw)`.

## Mobile

Below 860 px wide or in portrait: on landing the copy is at the top, the phone plays the
walkthrough at the lower right and the lens lies at the lower left, aimed at it. In the tour the
phone is pinned top centre at 46% of the viewport height, short copy sits below it, and the focus
ring crosses the bottom left with the count and step keys at the lower right, above the home
indicator. The canvas device pixel ratio is capped at 1.75.

## Reduced motion and no WebGL

- `prefers-reduced-motion` (and windows under 420 px tall): no pinning, no canvas, no autoplay.
  A static page: hero with a still of the lens, each group a heading with its list, each feature
  an in-flow article with its own phone and native video controls.
- No WebGL, or a lost context: stills of the lens stand in on landing and at the close, the
  focus-ring list shows as a plain engraved list, and everything else works as normal.
- The 3D chunk loads on idle after first paint. The hero copy and the phone never wait for it.
  A still captured from the same three.js scene covers the gap.

## The lens

Authored headless in Blender from `tools/lens/build_lens.py`; see `tools/lens/README.md` to
regenerate. Dimensions the page relies on are in `components/showcase/lens/lensSpec.ts`.

| Measure | Value |
| --- | --- |
| Triangles | 111,759 in the GLB (budget 150k) |
| Draw calls | 26 to 31 outside the lens, 23 inside; plus 1 for the index sleeve and 1 for the miniature |
| GLB | 982,024 bytes on disk, meshopt + quantisation, no textures inside; 264,600 bytes transferred (budget 1.5 MB) |
| Textures | one 512 px environment cube generated at load from light formers (no HDR download); four 256 px grain maps and one 64 px feather generated at load; the 4096x256 index sleeve canvas; one video texture that reuses the phone's own `<video>` |
| Stills | `poster-hero.webp` 58 KB, `poster-face.webp` 68 KB, captured from the three.js scene |
| Page weight | 761 KB transferred at the load event; 2.08 MB after the 3D chunk, the model and the walkthrough clip have loaded on idle (JS 474 KB, GLB 265 KB, video 714 KB, images 319 KB, fonts 284 KB, CSS 23 KB) |
| First paint | first contentful paint at about 0.2 s on localhost; the 3D chunk is requested on idle after it |
| Render loop | on demand: a frame is drawn when the scroll position changes, when the walkthrough delivers a video frame while the miniature is in view, and on resize. Nothing is drawn at rest in the tour |

Measured with Playwright against `next start`. WebGL in the build container is software rendered, so no
frame rate is quoted.

Materials: glass is eight reflection-only shells (one per surface) with thin-film coating colour
from `iridescence`, sorted far to near as the camera crosses them. `transmission` is not used: its
pass draws opaque objects only and clears to grey on a transparent canvas. Metal is anodised,
brushed and bead-blasted with anisotropy, ambient occlusion baked per vertex. Tone mapping ACES
filmic, sRGB output, exposure 1.0. Lighting: long strips parallel to the axis, four tall rim
verticals, two directional rims, one orange kicker.

Proportions modelled (1.0 = focus ring radius, about 20 mm): front glass diameter 0.81, name ring
1.83, barrel 1.81, rings 2.0, length 2.90. Third-party listings give 40 x 54.6 mm for the Tamron
13VG2812ASII-SQ; the model is slightly long. The two-plate DC iris follows how these units are
described; no teardown photo could be reached to verify it.

## Known gaps

- The tour runs on the shared catalog (23 features in five groups), trimmed into
  `components/showcase/features.json` by `scripts/showcase/sync-catalog.mjs`. Its copy is
  placeholder. The catalog has no group headlines, so the five two-line opener titles are written
  here (`catalog.ts`). Twelve features are new and have no capture yet: their phone shows a designed
  empty screen (number, name, "screen recording to come") until a still or clip lands.
- The walkthrough is a stand-in: the three sample clips joined with crossfades
  (`public/showcase/screens/walkthrough.mp4`). Only three features have clips; the rest show posters.
- Narration exists for 11 of the 23 features and the close, and was written for the old copy.
  The other stops hide the control.
- No phone enlarge mode. On a 390 px screen the pinned phone is about 183 px wide.
- The stills are captured at 1440x900. On very different aspect ratios the still and the live lens
  differ slightly in angle for the moment they cross.
- The iris plates are plain; there is no galvanometer arm.
- `pnpm lint` cannot run on this base (no ESLint config).

## How to run

```sh
pnpm install --frozen-lockfile
pnpm dev            # http://localhost:3000/
pnpm build && pnpm start
```

- `/` is the concept with the shared catalog: 23 features in five groups.
- `/prototype?features=30` pads the tour with marked placeholders to judge it beyond that.
- `/lens-lab` is the bare lens viewer used for look development.
- Checks: `pnpm typecheck`, `pnpm test`, `pnpm build`. `pnpm lint` opens Next's interactive ESLint
  setup because the repository has no ESLint config on this base; that is unchanged by this branch.

Stills and a scroll capture are in `docs/concepts/glass/preview/`.
