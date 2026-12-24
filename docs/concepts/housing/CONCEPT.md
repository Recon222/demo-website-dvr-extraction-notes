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
`tools/camera/build_camera.py` (one unit is 10 cm, the ball is 94 mm).

- Ceiling plate with three countersunk screws, base with a parting line, shoulder.
- On the base wall: a laser-marked rating label (`DVREN T28  PoE 802.3af  IP67  12V DC 6.5W`),
  a pan scale, and a gasketed reset and card hatch with two screws.
- Locking ring in brushed aluminium with 144 straight-knurled flutes between polished chamfers.
  This is the Calibrator's knurling, now on a real part.
- Eyeball with a shell seam, a rolled rim and a recessed flat face.
- Behind the front glass: a black PCB, twelve IR emitters (epoxy dome, die, solder pad), eleven
  surface-mount parts, a photocell at six o'clock, a mic port on the rim.
- An M12 board lens: ribbed barrel, five matte stepped baffles, four coated elements, an
  aperture stop, a sensor, and a bezel engraved `DVREN T28 2.8mm 1:1.6 1/2.7" 4MP IR 30m Ø12`.
- One orange light-block gasket around the lens. With the IR glow it is the only orange on the
  model, and the same orange as the page.
- Front glass in two parts: clear over the lens, IR-pass smoked over the emitters.
- `Mount` and `Ball` are separate nodes and the ball's origin is the centre of the sphere, so
  every pose is a legal rotation of the ball in its socket. Tilt stops at 63 degrees, where the
  face would meet the ring.

Materials are built in three.js by part name (`components/showcase/camera/scene.ts`): powder
coat with clearcoat and an orange-peel normal map, anisotropic brushed aluminium, iridescent
coatings that differ per element, additive glass so reflections do not darken what is behind
them. Light is one studio HDR rendered in Blender (`tools/camera/build_env.py`): a four-pane key
that shows as a window in the glass, a fill, two rim strips, a floor bounce, and nothing above,
because there is a ceiling there. Ambient occlusion is baked in Cycles to a second UV set. The
IR glow is one additive card per emitter, brighter the more the lens faces you, instead of a
full-screen bloom pass: the canvas stays transparent over the page and needs no render targets.

## Layout, with numbers

Wide screens. `unit = min(1vw, 1.6svh, 19px)`, header height `ceil = clamp(54px, 8svh, 74px)`.
Measured from the running page, not from the stylesheet.

| | 1440x900 | 1280x720 |
|---|---|---|
| Header (the ceiling) | 72 px | 58 px |
| Copy column | x 67 to 614 | x 60 to 546 |
| Camera box | 576 px square, centred on x 822, hangs from y 71; ball 226 px at rest, 298 px at an opener | 461 px square, centred on x 744, hangs from y 57; ball 181 px at rest, 239 px at an opener |
| Handset | 311 x 650 (72% of the height), x 1030 to 1341 | 249 x 520 (72%), x 943 to 1192 |
| Feature headline / body | 82 px / 20 px | 66 px / 17 px |

The ball is 39% of the camera box at rest (zoom 1.0), 47% in the hero (zoom 1.2) and 52% at a
group opener (zoom 1.32). The camera box is centred on the gap between the copy and the
handset, so at any width the camera is between the thing you read and the thing you watch.

Phones (under 760 px wide or taller than 5:4), 390x844: header 54 px; camera box 195 px at the
top right; kicker and two-line title top left beside it; handset 218 x 456 (56vw) centred;
short copy under the handset; group marks, the active group's cells and previous/next keys on
the bottom edge. The rocker is hidden while pinned (the second view is in the reading mode). On
the wall the handset steps back and the tiles take four columns.

## The picture position (state model)

There is one number, the picture position, a fractional stop index
(`components/showcase/useScrub.ts`).

- `locate(scroll)` maps the scroll offset to a fractional stop. Stop `i` rests where marker `i`
  starts. Markers are 62 svh apart for features, 88 svh after an opener, 95 svh after the hero.
- `shape()` turns that into the picture. Around every stop is a plateau, half the travel wide,
  where the picture is that stop exactly, with no wait. Between two plateaus the picture is
  scrubbed. The picture is a function of the scroll offset alone, behind a short damped follow,
  so it can never move against the hand.
- If the page is left between two plateaus for 190 ms with no finger on the glass, the page
  itself finishes the move it was making (`restFor`): on to the next stop if the last input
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

## The handoff, in six frames

One scrubbed move from the hero to the first opener:

1. Position 0. On load the camera runs a short power-on sweep, then faces you. IR off, the key
   light in the glass. The phone plays the walkthrough. No plate.
2. 0.1. The ball starts to turn toward the handset. The hero copy leaves by line.
3. 0.3. The emitters come up as dull red points, clockwise from twelve. A pool of light leaves
   the camera and starts across the gap (`--throw`).
4. 0.6. The pool is most of the way to the handset. The opener's numeral and title rise.
5. 0.9. The pool lands. The handset takes an orange edge on the camera's side, the plate prints
   `MULTI-VIEW · THE REQUEST`, and because the camera is now on it the screen splits into the
   group's channels.
6. 1 to 2. The first tile takes an orange frame and grows to fill the screen, the plate becomes
   `CH 01 · DASHBOARD`, the camera eases back from opener scale. The lit state holds until the
   close, where the IR goes off and the camera returns to you.

What stays changed for the whole tour: the IR ring is on, the handset sits in the camera's
light with its edge lit from the camera's side, and it carries a channel plate. No clock
readouts anywhere.

## The tour

- Two tiers. Opener: camera at its largest, numeral, title, the group's line-up, the handset in
  multi-view. Feature: copy, clip, matrix cell.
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
- A feature with no capture yet shows a slate (channel, name, `Capture to come`) on the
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

Where the machined language reads outside the model: the knurled ring is the widest thing in
the hero, the pan scale is the Calibrator's tick ruler, the keys and rocker are unchanged, and
the handset frame is brushed metal.

## Assets and performance

| | |
|---|---|
| Model | `camera.glb` 424 KB (meshopt, quantised), 26 meshes, 36,335 triangles |
| Ambient occlusion | `camera-ao.webp` 1024 px, 157 KB |
| Environment | `studio.hdr` 1024x512, 66 KB (one map) |
| Posters | three WebP stills with alpha, about 110 KB together |
| Total 3D payload | about 650 KB of model and textures, against a 1.5 MB budget |
| Draw calls | 38 (26 meshes, 12 glow cards) |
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
- The hero walkthrough is a stand-in joined from the three sample clips with ffmpeg
  (`public/showcase/screens/walkthrough.mp4`, force-added). Replace the file to replace it.
- `next.config.js` reads `NEXT_DIST_DIR` so a dev server can run beside a production build.

## Known gaps

- Twelve of the 23 features have no capture yet and show slates. Three have clips. The capture
  session's files drop into `public/showcase/screens/` by slug with no code change.
- Narration exists for the eleven original features only, and its scripts predate the new
  catalog copy.
- On phones the rocker's second view is only in the reading mode, and openers drop their
  line-up list (the multi-view on the handset carries it).
- Long tasks: none while scrolling with WebGL off. With it on, this container renders in
  software, so its frame times say nothing about a real GPU.

## How to run it

`pnpm install --frozen-lockfile && pnpm dev`, then open `/` (`/prototype` is the same page). `/prototype/camera?pan=40&tilt=55&ir=1&zoom=1.2` is the camera
alone.

Rebuild the model: `python3 -m venv .venv-bpy && .venv-bpy/bin/pip install bpy pillow numpy`,
then `.venv-bpy/bin/python tools/camera/build_camera.py`, `.venv-bpy/bin/python
tools/camera/build_env.py`, `tools/camera/optimize.sh`, and with the site running
`node tools/camera/posters.cjs`.
