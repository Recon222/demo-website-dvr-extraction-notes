# The Watch · `concept/housing`

Status: pitch (round 0). Sections marked TBD are filled in as the build lands.

## Thesis

A ceiling turret camera hangs from the header line, between the copy and the phone. It is the
one character on the page. On landing it looks at you. When you scroll it turns to the phone,
its IR ring comes on, and framing brackets leave the lens and lock onto the handset. For the
rest of the tour it does what a camera does: it tracks. It glances at each headline as it
arrives, then settles back on the phone while the clip plays. Every feature is a channel, and
the full catalog is a DVR multi-view wall that an officer will recognise from the back office of
every shop they have pulled footage from.

## The object

A fixed-lens IP turret ("eyeball") camera, ceiling mounted, modelled in Blender from a committed
Python script.

- Mount base with screw bosses and a cable notch, powder-coated graphite.
- Knurled locking ring in brushed aluminium (the Calibrator's knurling, now on a real part).
- The eyeball: a sphere cut by a flat face. Behind smoked front glass sit a ring of IR LEDs on a
  black PCB, a photocell, a mic port, and the lens.
- The lens: an M12 board lens with a ribbed barrel, stepped baffles, stacked elements with
  green and magenta coating colours, and an engraved bezel (`2.8mm 1:1.6 4MP IR`).
- One orange gasket ring around the lens: the page's single accent, on the object.
- Ball and mount are separate nodes. Pan and tilt are rotations of the ball in its socket, so
  every pose is physically possible.

Materials are assembled in three.js by part name (physical glass with iridescent coating,
anisotropic brushed metal, clearcoat powder coat), lit by one Blender-rendered studio HDR. AO is
baked to a second UV set. Knurling and PCB detail are baked normal maps, not geometry. IR glow
is per-emitter additive cards, not a full-screen bloom pass, so the canvas stays transparent
over the page and costs no extra render targets.

## How the camera shares the landing with the phone

The header's bottom hairline is the ceiling. The mount is fixed to it at roughly 54% of the
width, in the gap between the hero copy (left) and the phone (right). It never translates. It
is a mounted camera: it only pans and tilts. That one rule solves the sharing problem for every
state of the page, because the camera is always between the thing you read and the thing you
watch, and looks at one or the other.

- Landing: lens toward the visitor, glass catching the studio light. It follows the pointer by
  a few degrees. The phone on the right plays the walkthrough inside idle brackets.
- Paint order: copy and phone first. A poster of the same shot holds the camera's box until the
  3D chunk loads, then the canvas fades in over it. No layout shift: both are absolutely
  positioned in a fixed box.

## The handoff (hero to tour)

Scrubbed by scroll over one viewport height, reversible at any speed:

1. The ball yaws from the visitor toward the phone and tilts down.
2. The IR LEDs come on around the ring, one after another (day to night switch).
3. Four framing brackets leave the lens, travel across the gap, and close onto the phone bezel.
   A channel tag prints on the lock: `CH 01 · LIVE`.
4. The hero copy leaves by line. The first group opener arrives. The walkthrough crossfades to
   the first feature clip.

No clock readouts anywhere.

## The tour

Layout (wide): copy column on the left, camera top centre, phone pinned right for the whole
tour. One persistent phone element, clips crossfade.

- Tracking: when a feature becomes active, the camera glances left and a reticle locks onto the
  new headline (brackets draw, a hairline leader ties the reticle to the phone). Then the camera
  returns to the phone and the leader retracts. Scroll back and it plays in reverse order.
- Copy choreography: kicker (`CH 07 / Media capture`) with a rolling channel counter, the
  two-line headline rising by line out of a mask, body copy by line, a rule that draws, the
  rocker keys last. Exit mirrors entry in the scroll direction. Transitions are short timed
  sequences fired by scroll position, so text is never left half-revealed when you stop. Scroll
  itself continuously drives the camera, the progress scale and a small drift on the copy, so
  the page always moves under the hand.
- Groups: each group opens with a bigger beat. The camera turns back to face the visitor, the
  group numeral (`02`) and title take the copy column, and a strip of that group's channels
  previews what is coming. The phone stays put and shows the next clip's poster.
- Progress: a vertical tilt scale on the left margin. One tick per feature, gaps between
  groups, the active tick long and orange, past ticks chalk, future ticks dim. Hover or focus a
  tick to see its label, click to jump. A `CH 07 / 24` readout and previous/next rocker sit
  under the copy.
- The wall: after the tour, and behind the header's `Channels` button, a DVR multi-view grid of
  every feature grouped by row: poster, `CH nn`, label. Hovering a tile plays its clip and locks
  brackets on it. Selecting one jumps into the tour. The grid reflows from 6 columns to 2, and
  holds 11 or 24 tiles without a special case.
- Close: camera back on the visitor, IR off. `Your next extraction.` and the two keys.

Scroll engine: GSAP ScrollTrigger only. Pinning is CSS `position: sticky`.

## Mobile

Camera at the top centre looking down. Phone centred under it. Copy in a panel under the phone
(kicker, headline, short copy). The tilt scale becomes a horizontal tick strip under the header.
The wall is two columns. Same handoff, shorter travel.

## Reduced motion and no WebGL

Reduced motion: no pinning. Every feature is an in-flow article with its own phone and poster,
the camera is a still render in the hero, and the wall still works as the index. No WebGL or a
lost context: the poster stays. Three stills (facing you, watching the phone, facing you with IR
on) crossfade by state so the camera still "turns".

## What changed from the Calibrator

Kept: DM Sans and DM Mono, `#09090b` ground, chalk and muted text, the one orange, mono kickers,
two-line headlines, knurling, tick marks, rocker keys, the persistent enlargeable phone, the
narration control.

Gone: the etched dial plate, the clock face and the travelling digits, the `Preview / Two
minutes ahead` beat, the bottom ruler, the feature dropdown.

New: the camera and its behaviour, the framing brackets, channels and groups, the wall, the
tilt scale, a fuller type and spacing scale, choreographed copy.

## Assets and performance

TBD (GLB bytes, triangles, textures, environment, draw calls, long tasks).

## Known gaps

TBD.

## How to run it

`pnpm install --frozen-lockfile && pnpm dev`, then open `/`. `/prototype` shows the same page
padded to 24 features in 5 groups with marked placeholders.

Regenerate the model: `python3 -m venv .venv-bpy && .venv-bpy/bin/pip install bpy pillow numpy`
then `.venv-bpy/bin/python tools/camera/build_camera.py`.
