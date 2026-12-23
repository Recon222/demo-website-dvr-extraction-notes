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
- Locking ring in brushed aluminium with 144 straight-knurled flutes between polished chamfers.
  This is the Calibrator's knurling, now on a real part.
- Eyeball with a shell seam, a rolled rim and a recessed flat face.
- Behind the front glass: a black PCB, twelve IR emitters (epoxy dome, die, solder pad), eleven
  surface-mount parts, a photocell at six o'clock, a mic port on the rim.
- An M12 board lens: ribbed barrel, five stepped baffles, four coated elements, an aperture
  stop, a sensor, and a bezel engraved `DVREN T28 2.8mm 1:1.6 1/2.7" 4MP IR 30m Ø12`.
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

| | 1440x900 | 1280x720 |
|---|---|---|
| Header (the ceiling) | 72 px | 58 px |
| Copy column | x 67 to 585, centred on y 474 | x 60 to 521, centred on y 379 |
| Camera box | 594 px square, centred on x 824, hangs from y 71 | 475 px square, centred on x 744, hangs from y 57 |
| Ball at rest (zoom 1.0, tour) | 235 px, 26% of the height | 188 px, 26% |
| Ball in the hero (zoom 1.2) | 282 px, 31% | 225 px |
| Whole housing at an opener (zoom 1.4) | 437 px wide, 441 px tall | 350 px wide |
| Handset | 279 x 582, x 1062 to 1341, y 183 to 765 | 223 x 466, x 969 to 1192, y 146 to 612 |

Measured from the running page, not from the stylesheet.

The camera box is centred on the gap between the copy and the handset, so at any width the
camera is between the thing you read and the thing you watch.

Phones (under 760 px wide or taller than 5:4). 390x844: header 54 px; camera box 195 px at the
top right; kicker and two-line title top left beside it; handset 172 x 359 centred; short copy
under the handset; channel matrix and previous/next keys on the bottom edge. The rocker is
hidden while pinned (the second view is in the reading mode). On the wall the handset steps
back and the tiles take three columns.

## The picture position (state model)

There is one number, the picture position, a fractional stop index
(`components/showcase/useScrub.ts`).

- `locate(scroll)` maps the scroll offset to a fractional stop. Stop `i` rests where marker `i`
  starts. Markers are 62 svh apart for features, 88 svh after an opener, 95 svh after the hero.
- While the page moves the picture follows the scroll through a critically damped follow
  (rate 14). Once the page has been still for 150 ms the target becomes the nearest whole stop
  and the picture goes there (rate 7). So no resting scroll offset shows a half-revealed
  headline, and nothing scroll-jacks: the scroll bar is never moved.
- A gap of more than 2.5 stops (a jump from the wall, a deep link, a cold load on `/#slug`)
  lands at once.
- Everything else is a pure function of that number. Sections read `--x`, their distance from
  the picture. The camera pose is `poseAt(position)`. The multi-view reads `--grid` and
  `--pick`. The channel counter reads `--ch`. React re-renders only when the nearest stop
  changes.
- Above 3.2 stops per second the page is in surf mode: only channel and headline change, body
  copy and the rocker wait for the landing.
- Reversal needs no handling: scroll back and every function runs backward.

Budget per ordinary feature: three things move (the headline lines, the handset screen, the
matrix cell). Openers and first-of-group features get more.

## The handoff, in six frames

1. Position 0. Camera on you, IR off, glass showing the key light. The phone plays the
   walkthrough. No plate.
2. 0.15. The ball starts to turn toward the handset. Hero copy starts to leave, line by line.
3. 0.3 to 0.6. The IR emitters light clockwise from twelve. An orange pool grows under the
   camera, the handset's near edge picks up an orange rim.
4. 0.5. The picture now belongs to the first opener: the handset shows the group's multi-view,
   the plate prints `MULTI-VIEW · THE REQUEST`, the camera grows to its largest and faces you.
5. 1.0 to 2.0. On the way to channel 01 the camera reads the new headline (a glance to the
   left), then turns to the handset. The first tile of the multi-view gets an orange frame and
   grows to fill the screen.
6. 2.0. Camera on the handset with the lens and the whole ring still toward you, plate
   `CH 01 · CASES & LOCATIONS`, the clip plays. This lit state holds until the close, where the
   IR goes off and the camera returns to you.

What stays changed for the whole tour: the IR ring is on, the handset is lit from the camera's
side, and it carries a channel plate. No clock readouts anywhere.

## The tour

- Three tiers. Opener: camera at hero scale on you, numeral, title, the group's line-up, the
  handset in multi-view. First of a group: the camera reads the headline on its way to the
  handset. Ordinary: copy, clip, matrix cell.
- Copy: kicker (`CH 07 / Media capture`), a rule that draws, the headline rising by line out
  of a mask, body, rocker. Entry and exit are the same function of `--x`, so they mirror.
- The camera aims from live DOM rectangles (`aimAt`), placed half a viewport height in front of
  the wall it hangs from. That keeps every turn a three-quarter turn. It also follows whatever
  has attention: the pointer in the hero, a hovered call-to-action key, a hovered wall tile.
- Progress is the wall in miniature: one cell per channel, a gap and an underline per group,
  chalk for watched, orange for current. Hover for the label, click to jump. `CH 07 / 24` rolls
  with the scroll.
- The wall: one page per group, portrait tiles with `CH nn` and the label. Hovering a tile puts
  that channel on the handset and turns the camera to the tile. Arrow keys change page. It is
  also the header's `Channels` dialog, so jumping never costs the visitor their place.
- Close: IR off, camera on you, and it looks at whichever key you point at.

Scroll engine: GSAP (ScrollTrigger for scroll updates, the GSAP ticker for the follow).
Pinning is CSS `position: sticky`.

## Reduced motion and no WebGL

Reduced motion (or `Static view` in the Channels dialog): nothing is pinned. Every stop is an
in-flow section, each feature has its own handset with a poster and manual playback, the camera
is a still in the hero, the wall is the index. No WebGL, a failed load, or a lost context: the
posters stay. There are three, captured from the same scene in the same box by
`tools/camera/posters.cjs` (on you, on the phone, on you with IR on), and they swap by stop.
`?nowebgl` forces this.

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
| Model | `camera.glb` 389,548 bytes (meshopt, quantised), 23 meshes, 34,498 triangles |
| Ambient occlusion | `camera-ao.webp` 1024 px, 157 KB |
| Environment | `studio.hdr` 1024x512, 66 KB (one map) |
| Posters | three WebP stills with alpha, 112 KB together |
| Total 3D payload | 612 KB of model and textures, against a 1.5 MB budget |
| Draw calls | 35 (23 meshes, 12 glow cards) |
| GPU textures | 8 (AO, environment and its PMREM, two 128 to 256 px procedural maps, glow) |
| Render targets | none beyond the PMREM |
| Homepage first-load JS | 168 kB; three.js is a separate lazy chunk requested after idle |
| Frames | rendered on demand: the loop stops when the pose has settled |

## Decisions made without asking

- Narration is kept for features only. The intro and close clips described the clock beat that
  the brief removed.
- `pnpm lint` has no ESLint configuration on the base branch and prompts interactively. I did
  not add one. Typecheck, tests and build are the gates used here.
- The header became a solid bar because it is the ceiling the camera hangs from.
- The hero walkthrough is a stand-in joined from the three sample clips with ffmpeg
  (`public/showcase/screens/walkthrough.mp4`, force-added). Replace the file to replace it.
- `next.config.js` reads `NEXT_DIST_DIR` so a dev server can run beside a production build.

## Known gaps

- Only three features have clips. The others show posters until the capture session lands.
- The catalog is today's eleven features in four groups I named from the job. `/prototype`
  pads to 24 with marked placeholders. Swap `components/showcase/catalog.ts` when the real
  catalog arrives.
- On phones the rocker's second view is only in the reading mode.

## How to run it

`pnpm install --frozen-lockfile && pnpm dev`, then open `/`. `/prototype` is the same page at
24 channels in five groups. `/prototype/camera?pan=40&tilt=55&ir=1&zoom=1.2` is the camera
alone.

Rebuild the model: `python3 -m venv .venv-bpy && .venv-bpy/bin/pip install bpy pillow numpy`,
then `.venv-bpy/bin/python tools/camera/build_camera.py`, `.venv-bpy/bin/python
tools/camera/build_env.py`, `tools/camera/optimize.sh`, and with the site running
`node tools/camera/posters.cjs`.
