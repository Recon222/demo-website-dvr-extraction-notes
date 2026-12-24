# The Varifocal

Homepage concept for DVREN, lane `concept/glass`, built on The Calibrator (`concept/calibrator` @ `51fe210`).

## Thesis

A CCTV camera sees it. Your phone keeps the record. Scroll through the camera's glass and what
resolves on the other side is the phone.

The object is a vandal dome camera in macro, modelled against forty reference photos: warm
off-white drum housing, black gasket collar, clear polycarbonate bubble, a C-shaped infrared board
with six collimated LEDs and a light sensor, pocketed Torx screws, a three-axis yoke, and inside it
a 2.8-12 mm varifocal as the lens module. It is always whole and it is never panned. The visitor
moves: in front of it on landing, through its glass for the handoff, inside the bubble beside the
module's focus ring for the tour, back out in front of it at the close.

(Revision 1 of this concept used the bare varifocal as the hero. The owner found it read as
"another camera lens", so the lens became the module inside a dome. `PITCH.md` records both.)

## How the camera shares the landing with the phone

The landing is set as an editorial cover: a small lead-in line ("CCTV recovery,"), then "from
request / to report."
very large across the page above a hairline rule, with the lede and the two keys small beneath it
and a mono line of page facts at the foot. The dome hangs in the foreground as it would from a
ceiling, three-quarter on, whole silhouette in frame, between the copy and the phone. (The PoE
pigtail is modelled but not shown on the page: it ran into the keys.) The phone
plays the full walkthrough on the right, and its screen is reflected in the dome's bubble: a
feathered patch of the bubble's own surface, placed where a convex mirror would show the phone.

Layering: the phone is DOM under a transparent canvas and the copy is DOM above it, so the 3D
object can pass in front of the real phone.

## The handoff

1.1 viewports of scroll, a pure function of scroll position, the same in both directions.

1. The landing copy leaves, then the viewer comes onto the lens axis. The dome is now between the
   eye and the phone, and the phone itself is out of view behind it. **The signature frame:** the
   camera's eye holding the phone's picture. The phone's screen sits in the lens's front element,
   inside the ring of LEDs, and grows as the viewer pushes toward it.
2. Push in: through the bubble as its reflections sweep outward, between the LEDs as they come up
   to a dim red glow, into the front element of the module, through the two-blade diamond iris as
   it opens, into the dark of the barrel.
3. In the dark the 3D layer clears and the picture resolves from soft to sharp. It is the phone,
   now on the first feature's clip.

No clocks, no travelling digits, no pan or tilt, nothing taken apart.

## The tour

One optical verb per job.

| Verb | Job | How often |
| --- | --- | --- |
| Dolly | the handoff, and nothing else | once |
| Zoom | group change: the module's zoom ring turns one detent, an opener sets | 5 times |
| Focus | feature change: the focus ring turns one notch, the phone screen takes a short rack focus and exposure settle, copy racks from soft to sharp line by line | once per feature |
| Iris | seen from in front, during the handoff only | once |

- The phone is pinned on the right for the whole tour. Clips crossfade over 0.5 s; the next clip
  is decoded ahead and keeps its decoder when it becomes current. Tapping the phone enlarges the
  same handset in place.
- **The progress control is the module's own focus ring**, seen in macro from inside the bubble.
  A sleeve on the ring is engraved with every stop (number and name for a feature, name and focal
  length in orange for a group) and turns one notch per stop under a fixed index mark. It is
  scrubbed by the scroll, so it shows exact position between stops. The same list is laid over
  it as links that follow the barrel's curve: it can be clicked, tabbed and read aloud, and it is
  what shows when WebGL is unavailable. The LEDs hold a constant glow and never count anything.
- The rest of the camera falls off into the dark around the ring, so no part of it crosses the
  copy.
- Copy is switched at thresholds and resolves on its own clock (about 0.5 s, line by line), so
  type is whole wherever the wheel stops. No scroll snapping.
- Group openers follow the job (The request, On scene, Report and export, Team and cloud, Setup
  and security): part number, a two-line title, one line of copy, and the group's features as a
  ruled list of links, in two columns when the group is long. The phone stays visible and shows
  the group's first clip that exists, so the handoff resolves onto a real recording.
- Beside the ring: count (`07 / 23`), previous and next keys, and a "Next part" skip.
- Left and right arrow keys step through stops. Deep links (`/#notes`, `/#features`,
  `/#group-on-scene`) resolve on load. Stepping replaces the history entry.
- A feature with no capture yet shows a designed empty screen on the phone (number, name,
  "screen recording to come").

Scroll budget: 1.1 viewports for the handoff, 0.4 from an opener to its first feature, 0.6 per
step, 1.1 for the close. With the catalog's 23 features in five groups the page is 17.8 viewports
and the first feature is 1.5 viewports from the top. A group of more than six pauses half way: a
second opener ("On scene, part two.") names the features still to come.

## The close

The signature frame again, at rest and large. The viewer steps back out to a macro: the housing is
below the frame, the clear bubble rises from the bottom edge, and the lens looks out of it with the
phone's picture level in its glass inside the ring of LEDs. The copy uses the cover layout ("Ready
for / your next / extraction."), clear of the camera, and the two actions swap emphasis. On a
narrow screen the phone steps away for this frame and the camera holds its picture alone. A plain
footer follows with a large cropped wordmark.

## What changed from the Calibrator

Removed: the clock face, the travelling digits, the "Two minutes ahead" preview stop and its
narration, the photographic dial plate and the per-feature second view.

Kept: DM Sans and DM Mono, `#09090b` / `#fafafa` / `#c5c5c7` / `#ff812f`, mono uppercase kickers,
two-line headlines, the pressed-key actions and rocker keys, tick and knurl materiality, the phone
on the right, tap to enlarge, deep links, arrow keys, narration.

New: a real 3D dome camera; the cover-page landing; the through-the-glass handoff; groups from the
shared catalog; the focus-ring index; a type scale and an 8 px spacing scale as custom properties;
GSAP ScrollTrigger as the single scroll engine (plus SplitText for line reveals and
ScrollToPlugin for key and link jumps).

## Type and spacing

| Step | Size (1440x900 / 1280x720 / 390x844) | Line height | Tracking | Use |
| --- | --- | --- | --- | --- |
| Display | 132 / 118 / 55 px | 0.88 | -0.068em | landing and close statements, DM Sans 700 |
| Title | 79 / 68 / 35 px | 0.97 | -0.057em | feature and group headlines |
| Body | 20 / 18 / 16 px | 1.42 | -0.018em | copy, measure 23em |
| Mono | 13 / 11.5 / 11.3 px | 1.5 | 0.11em | kickers, counts, captions, DM Mono uppercase, 11 px floor |

Spacing steps: 4, 8, 12, 16, 24, 32, 48, 64, 96 px. Page padding `clamp(24px, 5vw, 96px)`.
Copy column `min(41vw, 760px)`; the cover statement runs to the phone's column. Phone height `min(74svh, 48vw)`.

## Mobile

Below 860 px wide or in portrait: on landing the cover statement is at the top, the phone plays the
walkthrough at the lower right and the dome hangs at the lower left. In the tour the phone is
pinned top centre at 46% of the viewport height and can be tapped to fill the screen, short copy
sits below it, and the focus ring crosses the bottom left with the count and 44 px step keys at
the lower right, above the home indicator. The canvas device pixel ratio is capped at 1.75.

## Reduced motion and no WebGL

- `prefers-reduced-motion` (and windows under 420 px tall): no pinning, no canvas, no autoplay.
  A static page: the cover with a still of the dome, each group a heading with its list, each
  feature an in-flow article with its own phone and native video controls.
- No WebGL, a lost context, or a model that has not loaded yet: stills of the dome stand in on
  landing and at the close, the phone stays in view through the handoff (it is hidden only while
  a live dome is in front of it), the focus-ring list shows as a plain list, and everything else
  works as normal.
- The 3D chunk loads on idle after first paint. The copy and the phone never wait for it. A still
  captured from the same three.js scene covers the gap.

## The camera model

Authored headless in Blender from `tools/lens/build_dome.py` (housing, bubble, gimbal, IR board)
and `tools/lens/build_lens.py` (the varifocal module); see `tools/lens/README.md` to regenerate.
Both are judged against the photos listed in `hardware-references.md`. Dimensions the page relies
on are in `components/showcase/lens/domeSpec.ts` and `lensSpec.ts`.

| Measure | Value |
| --- | --- |
| Triangles | dome 40,063 + lens module 111,759. 146,834 are drawn in the landing view (budget 150k) |
| Draw calls | 56 in the landing view (dome and module), fewer inside the lens; plus the index sleeve, the bubble reflection and the picture in the lens glass |
| GLBs | `dome.glb` 453 KB on disk, about 203 KB transferred; `lens.glb` 982 KB on disk, 265 KB transferred. about 470 KB together over the wire (budget 1.5 MB). Meshopt and quantisation, no textures inside |
| Textures | one 512 px environment cube generated at load from light formers (no HDR download); a few small grain and feather maps generated at load; the 4096x256 index sleeve canvas; the walkthrough's still, reused for the reflections |
| Stills | `poster-hero.webp` 39 KB, `poster-face.webp` 37 KB, captured from the three.js scene |
| Page weight | 559 KB transferred at the load event; 1.38 MB once the 3D chunk and both models have loaded on idle (JS 476 KB, GLB 465 KB, fonts 284 KB, images 127 KB, CSS 24 KB). The walkthrough clip streams separately: 3.4 MB at 720 px wide; feature clips are 0.4 to 1.6 MB |
| First paint | first contentful paint at about 0.2 s on localhost; the 3D chunk is requested on idle after it |
| Render loop | on demand: a frame is drawn when the scroll position changes and on resize. Nothing is drawn at rest, on the landing, in the tour or at the close |

Measured with Playwright against `next start`. WebGL in the build container is software rendered, so no
frame rate is quoted.

Materials: all glass (the bubble's two surfaces and the module's eight) is reflection-only shells
with thin-film coating colour from `iridescence`, sorted far to near as the camera crosses them.
`transmission` is not used: its pass draws opaque objects only and clears to grey on a transparent
canvas. The housing is a matte warm off-white powder coat; the module is anodised and knurled
metal with ambient occlusion baked per vertex. Tone mapping ACES filmic, sRGB output. There is no
bloom pass: LED glow is an additive card per emitter.

Proportions modelled against the references: bubble 0.70 of the base diameter (photos: 0.57 to
0.76), total height 0.76 of the base diameter (photos: 0.71 to 0.73, so slightly tall), bubble
protruding half its diameter, front glass 14.5% of the bubble diameter. Three corrections the
photos forced: the housing is white with a black collar, not dark; the infrared is six collimated
LEDs on a C-shaped board with a light sensor in the gap, not an even ring; and the bubble is clear
over a black interior, about two thirds of the base wide, not a smoked ball.

## Known gaps

- The tour runs on the shared catalog (23 features in five groups), trimmed into
  `components/showcase/features.json` by `scripts/showcase/sync-catalog.mjs`. Its copy is
  placeholder. The catalog has no group headlines, so the five two-line opener titles are written
  here (`catalog.ts`). A feature with no capture shows a designed empty screen (number, name, "screen recording to
  come") until a still or clip lands.
- Eighteen features have clips recorded from the real app and the landing has the real
  walkthrough. Five have no capture yet (media library, media document, case map file, devices
  and users, cloud sync) and show the designed empty screen. The 1080 px masters are not used:
  the enlarged phone plays the same 720 px clip so the decoder and position carry over.
- Narration exists for 11 of the 23 features and the close, and was written for the old copy and
  the old footage.
  The other stops hide the control.
- Beside the product photos the dome passes at thumbnail size by the modeller's own comparison;
  beside the installed-on-a-wall photo it does not: it is a clean studio object with no back box,
  conduit or dirt. The bubble's highlight follows the viewer rather than the room.
- In the tour the only parts of the camera in view are the module's rings and a little of the
  yoke; the rest is in the dark.
- The stills are captured at 1440x900. On very different aspect ratios the still and the live lens
  differ slightly in angle for the moment they cross.
- The iris plates are plain; there is no galvanometer arm. The module's manual zoom and focus
  locks are general knowledge, not taken from a teardown photo.
- One console notice is filtered: three r183+ announces `THREE.Clock` as deprecated every time
  React Three Fiber 9 constructs it.
- `pnpm lint` cannot run on this base (no ESLint config).

## How to run

```sh
pnpm install --frozen-lockfile
pnpm dev            # http://localhost:3000/
pnpm build && pnpm start
```

- `/` is the concept with the shared catalog: 23 features in five groups.
- `/prototype?features=30` pads the tour with marked placeholders to judge it beyond that.
- `/lens-lab` is the bare camera viewer used for look development (`?model=lens` for the module alone).
- Checks: `pnpm typecheck`, `pnpm test`, `pnpm build`. `pnpm lint` opens Next's interactive ESLint
  setup because the repository has no ESLint config on this base; that is unchanged by this branch.
- Reference photos are not in the repository. `hardware-references.md` lists where each came from.

Stills and a scroll capture are in `docs/concepts/glass/preview/`.
