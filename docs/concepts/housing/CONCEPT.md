# The Watch · `concept/housing`

## Thesis

A motorised ceiling turret camera hangs from the header line, in the gap between the copy and
the phone. It is the one character on the page and it obeys one rule: it is mounted, so it never
travels. It pans and tilts. On landing it looks at you. Scroll and it turns to the handset, its
IR ring comes on LED by LED, and from then on the phone is lit from the camera's side and
carries a channel plate. Every feature is a channel. Every group opens the way a recorder does:
the handset splits into that group's multi-view and one tile grows to full screen. The whole
catalog is a wall of channels, paged by group, that an officer will recognise from the back
office of every shop they have pulled footage from.

## The object

A fixed-lens IP turret ("eyeball") camera, modelled in Blender 5.3 from
`tools/camera/build_camera.py` and corrected against 40 reference images of real turrets
(`docs/concepts/housing/hardware-references.md`; the images themselves are not in the
repository). One unit is 10 cm.

What the photographs changed. The first model was built from memory: a dark cylinder with a
knurled collar and an exposed ring of twelve LEDs. Against the photos that was wrong in three
ways, and all three are fixed:

- Body. Real turrets are three stacked parts with no neck: a base band, a shroud cut at an
  angle, and a near-complete ball in satin white. The model is now that, 110 mm across and
  90 mm tall, with the ball 0.73 of the base. The shroud's short side faces forward and its
  long side hides the back of the ball, with a narrow dark gap around it.
- Face. A ring of exposed LEDs is the old analog look. Current turrets have one disc of black
  glass, 0.82 of the ball, with a small lens in the middle and the emitters behind the mask.
  Unlit, the face is black glass. As the IR comes up the mask passes ten dull red points.
- Details. Knurling belongs on the face bezel, not on a collar: the bezel is a ribbed ring in
  the body colour. There is one seam, between band and shroud. No mounting screws show. One
  lock screw sits on the band, the maker's mark is a flat print on the band, the microphone is
  a pinhole at the top of the bezel and the light sensor a glassy dot low on the face.

The lens is an M12 board lens: matte stepped baffles, four coated elements, an aperture stop, a
sensor, and an engraved ring (`2.8mm 1:1.6 1/2.7" 4MP IR`).

`Mount` is the base band and never moves. `Pan` is the shroud and turns about the vertical
axis, as a real shroud does on its base. `Ball` only tilts inside it, between 8 and 58 degrees
from straight down, which is what the shroud's opening allows. So every pose on the page is one
an installer could set.

Materials are built in three.js by part name (`components/showcase/camera/scene.ts`): satin
white moulding with a fine orange-peel normal map and baked ambient occlusion, black mask glass
with a clear coat, iridescent coatings that differ per lens element, additive clear glass.
Light is one studio HDR rendered in Blender (`tools/camera/build_env.py`): a modest four-pane
key, a fill, two rim strips, a floor bounce, and nothing above, because there is a ceiling
there. The IR glow is one small additive card per emitter instead of a full-screen bloom pass:
the canvas stays transparent over the page and needs no render targets.

The page's one orange is no longer on the camera. On the model the only warm colour is the
emitters when lit.

Two finishes share the geometry. White is the default: 31 of the 40 references are white, and
it reads as a security camera fastest on a dark page. `?finish=black` shows the black one, which
real turrets also ship in and which sits closer to the Calibrator's dark hardware. A still of
each is in `preview/`. The posters behind the no-WebGL fallback are of the white finish only.

## Layout, with numbers

Wide screens. `unit = min(1vw, 1.6svh, 19px)`, header height `ceil = clamp(54px, 8svh, 74px)`.
Measured from the running page, not from the stylesheet.

| | 1440x900 | 1280x720 |
|---|---|---|
| Header (the ceiling) | 72 px | 58 px |
| Copy column | x 67 to 614 | x 60 to 546 |
| Camera box | 576 px square, centred on x 822, hangs from y 71 | 461 px square, centred on x 744, hangs from y 57 |
| Handset | 311 x 650 (72% of the height), x 1030 to 1341 | 249 x 520 (72%), x 943 to 1192 |
| Feature headline / body | 82 px / 20 px | 66 px / 17 px |

The camera is drawn at zoom 1.0 at rest, 1.22 in the hero and 1.34 at a group opener. The camera box is centred on the gap between the copy and the
handset, so at any width the camera is between the thing you read and the thing you watch.

Upright screens (under 760 px wide, or taller than 5:4, so phones and tablets held upright)
share one layout. The camera hangs at the top right. The kicker and a two-line title sit top
left beside it. The handset is centred and takes the room left between that block and the
block under it (copy, keys or the matrix), up to 56vw wide: 218 x 456 at 390x844, 357 px wide at
820x1180. The rocker is hidden while pinned (the second view is in the reading mode). On the
wall the handset steps back and the tiles take four columns. `tools/preview/overlap.cjs` checks
thirteen sizes from 360x740 to 1440x900, seven stops each, for copy drawn over the handset or
off screen: none in 91 states.

## The picture position (state model)

There is one number, the picture position, a fractional stop index
(`components/showcase/useScrub.ts`).

- `locate(scroll)` maps the scroll offset to a fractional stop. Stop `i` rests where marker `i`
  starts. Markers are 62 svh apart for features, 88 svh after an opener, 95 svh after the hero.
- `shape()` turns that into the picture. Around every stop is a plateau, half the travel wide,
  where the picture is that stop exactly, with no wait. Between two plateaus the picture is
  scrubbed. The picture is a function of the scroll offset alone, behind a short damped follow,
  so it can never move against the hand.
- If the page is left between two plateaus for 80 ms with no finger on the glass, the page
  itself finishes the move it was making (`restFor`) in a 220 ms tween that any input cancels: on to the next stop if the last input
  went forward, back if it went back. The rest point is inside the plateau, so a small nudge
  from rest changes nothing. Picture and scroll position always agree.
- A gap of more than 2.5 stops (a jump from the wall, a deep link, a cold load on `/#slug`)
  lands at once.
- Everything else is a pure function of the picture. Sections read `--x`, their distance from
  it. The camera pose is `poseAt(position)`. The multi-view reads `--grid` and `--pick`, the
  light pool `--throw`, the channel counter `--ch`. React re-renders only when the nearest stop
  changes.
- Above 3.2 stops per second the page is in surf mode: only channel and headline change, body
  copy and the rocker wait for the landing.

Round 1 of the checker rejected the first model, in which the picture settled to a whole stop
after idle while the scroll stayed put. Wheel notches made it lurch and return. This replaced it.

Budget per ordinary feature: three things move (the headline lines, the handset screen, the
matrix cell). Openers get more.

## The landing

The Calibrator's hero block (kicker, three-line headline, paragraph and keys in one stack on the
left third) is gone. The landing is set like the title sheet of a drawing:

- Four grid verticals run the height of the stage: the left margin, the camera's plumb line
  (dashed), the handset's left edge and the right margin. Everything on every stop sits on them.
- Beside the mount, a live readout of the camera (`PAN +037°  TILT 052°  IR ON`), written from
  the same pose the camera is given, with the pan scale and its orange index on the ceiling line
  above it. They change with the scroll, the pointer and whatever the camera is looking at.
- Top left, a title block: the product line in mono, then the five groups as ruled rows
  (`01 The request 04 CH`), each a link into the tour, then a tally (`23 channels / 5 groups /
  On device`).
- The headline is re-set as two lines, `From request / to report.`, at 120 px on a 1440 screen,
  along the bottom of the stage and running under the camera, with `DVR extractions` as a mono
  line above it.
- Under a rule: the one-sentence pitch, the two keys and the tour link, in a row.
- The handset stays on the right playing the walkthrough.

## The handoff, in six frames

One scrubbed move from the hero to the first opener:

1. Position 0. Once the canvas has taken over from the poster the camera runs a short power-on
   sweep, then faces you, and the readout beside the mount follows it. IR off, the face black
   glass. The handset holds the walkthrough's poster until the sweep is done, then plays. The phone plays the walkthrough. No plate.
2. 0.1. The ball starts to turn toward the handset. The hero copy leaves by line.
3. 0.3. The emitters come up as dull red points, clockwise from twelve. A pool of light leaves
   the camera and starts across the gap (`--throw`).
4. 0.6. The pool is most of the way to the handset. The opener's numeral and title rise.
5. 0.9. The pool lands. The handset takes an orange edge on the camera's side and, because the
   camera is now on it, its channels switch on one after another over the walkthrough while the
   plate prints `MULTI-VIEW · THE REQUEST`.
6. 1 to 2. The first tile takes an orange frame and grows to fill the screen, the plate becomes
   `CH 01 · DASHBOARD`, the camera eases back from opener scale. The lit state holds until the
   close, where the IR goes off and the camera returns to you.

What stays changed for the whole tour: the IR ring is on, the handset sits in the camera's
light with its edge lit from the camera's side, and it carries a channel plate. No clock
readouts anywhere.

## The tour

- Two tiers. Opener: camera at its largest, numeral, title, the group's line-up, the handset in
  multi-view. Feature: copy, clip, matrix cell.
- A group of more than six channels gets a second look at its multi-view half way (`4 of 8
  watched. 4 to go.`), with the watched tiles dimmed and ticked and the next one picked. No run
  of features is longer than six.
- The multi-view is split the way a recorder would for the count: 2x1, 2x2, 3x2 or 3x3, with
  tiles that keep the screen's shape. A spare cell is a group card, a second one `No signal`.
- Copy: kicker (`CH 07 / Time offset`), a rule that draws, the headline rising by line out of a
  mask, body, rocker. Entry and exit are the same function of `--x`, so they mirror.
- The camera aims from live DOM rectangles (`aimAt`), placed half a viewport height in front of
  the wall it hangs from. That keeps every turn a three-quarter turn with the lens and ring
  toward you. It also follows whatever has attention: the pointer in the hero, a hovered
  call-to-action key, a hovered wall tile.
- Progress is the wall in miniature: one 24 px cell per channel, a gap and an underline per
  group, chalk for watched, orange for current. It is one tab stop with arrow keys inside.
  Hover for the label, click to jump. `CH 07 / 23` rolls with the scroll. On phones it shows
  groups as marks and only the active group's cells.
- The wall shows every channel on one screen, in order, as landscape tiles with `CH nn`, the
  group number and the label: eight columns on desktop, four on phones. The group keys do not
  page it. They pick a group out and dim the rest. Hovering a tile puts that channel on the
  handset and turns the camera to the tile. It is also the header's `Channels` dialog, so
  jumping never costs the visitor their place.
- A feature with no capture yet (five today) shows a slate (channel, name, `Capture to come`) on the
  handset, in the multi-view and on the wall.
- Close: IR off, camera on you, and it looks at whichever key you point at.

Scroll engine: GSAP (ScrollTrigger for scroll updates, the GSAP ticker for the follow).
Pinning is CSS `position: sticky`.

## Reduced motion and no WebGL

Reduced motion (or `Static view` in the Channels dialog): nothing scrubs and nothing plays by
itself. Stops are short in-flow sections, about 44 svh each instead of a screen. The handset
stays pinned on the right and changes its still as sections pass, with the multi-view as a
still at each opener and manual playback when enlarged. The camera is a still in the hero. The
wall is the index. No WebGL, a failed load, or a lost context: the posters stay. There are
three, captured from the same scene in the same box by `tools/camera/posters.cjs` (on you, on
the handset, on the handset at opener scale), and they swap by stop. `?nowebgl` forces this.

## What changed from the Calibrator

Kept: DM Sans and DM Mono, `#09090b`, chalk and muted text, the one orange, mono kickers,
two-line headlines, raised keys, the rocker, the tilting metal handset and its enlarge and zoom,
narration on features.

Gone: the dial plate photograph, the clock face and travelling digits, the `Preview / Two
minutes ahead` beat, the bottom ruler, the feature dropdown, narration for the intro and close
(the intro script was about the clock).

New: the camera and its behaviour, groups and channels, multi-view openers, the wall, the
channel matrix, the pan scale under the header (tick marks either side of the mount with an
orange index that follows the ball), the lit handset and plate, the settle-at-rest scroll model,
a type and spacing scale in `watch.css`.

Where the machined language reads: the ribbed bezel around the camera's face, the pan scale under
the header (the Calibrator's tick ruler), the keys and rocker (unchanged), the brushed-metal
handset frame, and the drawing grid.

## Assets and performance

| | |
|---|---|
| Model | `camera.glb` 303 KB (meshopt, quantised), 23 meshes, 28,207 triangles |
| Ambient occlusion | `camera-ao.webp` 1024 px, 118 KB |
| Environment | `studio.hdr` 1024x512, 66 KB (one map) |
| Posters | three WebP stills with alpha, 63 KB together |
| Total 3D payload | about 540 KB of model and textures, against a 1.5 MB budget |
| Draw calls | 33 (23 meshes, 10 glow cards) |
| GPU textures | 7 (AO, environment and its PMREM, a 128 px procedural normal map, glow) |
| Render targets | none beyond the PMREM |
| Homepage first-load JS | 168 kB; three.js is a separate lazy chunk requested after idle |
| Frames | rendered on demand: the loop stops when the pose has settled |

## Decisions made without asking

- Narration is kept for features only. The intro and close clips described the clock beat that
  the brief removed.
- `pnpm lint` has no ESLint configuration on the base branch and prompts interactively. I did
  not add one. Typecheck, tests and build are the gates used here.
- The header became a solid bar because it is the ceiling the camera hangs from.
- The tour reads `docs/concepts/v2/feature-catalog.json` directly, so re-pulling the shared file
  updates the page.
- The walkthrough and the eighteen feature clips are the capture session's real-app recordings
  from `assets/app-walkthrough` (cf0b5c5), 720 px wide, force-added under
  `public/showcase/screens/`. Wall and multi-view tiles use 300 px thumbnails made by
  `scripts/showcase/thumbnails.sh`. The 1080 px masters that came with them are not used and not
  committed here: swapping the source when the handset is enlarged would reset the decoder, and
  the existing tests pin that enlarging keeps the same video and its position.
- The walkthrough holds its poster until the camera's power-on sweep is done, and again at the
  close, so the first and last things beside the copy are a populated case list.
- The four older stills behind some rockers' second key (site, cameras, adjusted ranges,
  security) were from the earlier demo UI and are removed. Where the new footage has a matching
  screen the second key uses it; otherwise the second key changes the copy only.
- The root layout's four marketing fonts no longer preload, because the homepage uses none of
  them. They still load on the pages that use them.
- The camera is white. That departs from the Calibrator's dark metal, on the owner's
  instruction to build against real hardware: 31 of the 40 references are white.
- `next.config.js` reads `NEXT_DIST_DIR` so a dev server can run beside a production build.

## Known gaps

- Five of the 23 features have no capture yet and show slates: media library, media document,
  case map file, devices and users, cloud sync. Eighteen have clips and posters. New files drop
  into `public/showcase/screens/` by slug with no code change (then run
  `scripts/showcase/thumbnails.sh`).
- Narration exists for the eleven original features only, and its scripts predate the new
  catalog copy.
- On phones the rocker's second view is only in the reading mode, and openers drop their
  line-up list (the multi-view on the handset carries it).
- No number from real hardware. This container has no GPU: WebGL runs in software here, so its
  frame times and long tasks say nothing about a real device. What can be stated: no long tasks
  while scrolling with WebGL off, 33 draw calls, 28k triangles, 7 textures, no render targets,
  and a loop that stops when the pose has settled. A trace on a real laptop and phone is still
  owed before shipping.

## How to run it

`pnpm install --frozen-lockfile && pnpm dev`, then open `/` (`/prototype` is the same page). `/prototype/camera?pan=40&tilt=55&ir=1&zoom=1.2` is the camera
alone.

Rebuild the model: `python3 -m venv .venv-bpy && .venv-bpy/bin/pip install bpy pillow numpy`,
then `.venv-bpy/bin/python tools/camera/build_camera.py`, `.venv-bpy/bin/python
tools/camera/build_env.py`, `tools/camera/optimize.sh`, and with the site running
`node tools/camera/posters.cjs`.
