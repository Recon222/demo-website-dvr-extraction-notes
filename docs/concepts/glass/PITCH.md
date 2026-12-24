# The Varifocal · pitch

## Revision 2 (after the owner saw the first stills)

The owner: "That lens just looks like another camera lens. I said it needs to be more CCTV
focussed." A bare interchangeable varifocal reads as CCTV to an installer and as a camera lens to
everyone else. The lane stays optical. The object changes.

- **Object.** A vandal dome camera in macro, always whole: the housing base, the trim ring, the
  clear polycarbonate bubble, and inside it the varifocal module on its gimbal, ringed by the
  infrared LED board (LEDs, light sensor). The varifocal built for revision 1 is the module.
- **Landing.** The dome in the foreground, three-quarter on, with the phone's walkthrough reflected
  in the bubble. Copy top left, phone right.
- **Handoff.** The viewer comes onto the lens axis and pushes in: through the bubble as its
  reflections sweep outward, between the LEDs as they come up to a dim red glow, into the front
  element, through the diamond iris and into the dark of the barrel. The picture resolves from soft
  to sharp, and it is the phone. No pan or tilt. Nothing is taken apart.
- **Tour.** The viewer rests inside the bubble beside the module. Its focus ring is the progress
  control, engraved with every stop and turning one notch per feature; the zoom ring turns per
  group. The LEDs hold a constant glow and never count anything.
- **Close.** The viewer steps back out and faces the dome: lens in the middle, LED ring around it,
  trim ring, base. The stills for reduced motion and no WebGL are this dome too.

What follows is the round 0 pitch and is kept for the record. Its object and handoff are superseded
by the revision above and by the checker's round 0 critique; its tour, mobile and fallback sections
were reworked as described in `CONCEPT.md`.

## Round 0 pitch

Lane: `concept/glass`. Base: The Calibrator.

## Thesis

The Calibrator put a machined dial behind the phone. The Varifocal replaces the dial with the thing
an installer actually holds: a 2.8-12 mm CS-mount varifocal CCTV lens, in macro. The page is one
optical move. On landing the lens is aimed at the phone. Scrolling looks through it: the glass comes
up, the iris stops down, focus pulls, and the phone is what the lens resolves. The feature tour then
runs on the lens's own vocabulary: focus distance is progress, zoom steps are groups, the iris is
the cut between groups.

## The object

A CS-mount varifocal lens, modelled from a committed Blender script (`tools/lens/build_lens.py`):

- Chromed CS mount thread and rear element.
- Black anodised barrel with two knurled rings, ZOOM (`T ↔ W`) and FOCUS (`N ↔ ∞`), each with the
  knurled thumbscrew lock an installer turns with two fingers.
- DC auto-iris motor pod on the flank with its short cable. This is the detail that says CCTV and
  not photography.
- Front name ring engraved `2.8-12mm 1:1.4 1/2.7" IR CS` in white, one orange index mark.
- Stacked glass: front element, two inner groups, each surface with its own coating colour
  (magenta, green, amber) so the stacked reflections read as real optics.
- A seven-blade iris that actually opens and closes. Zoom and focus rings are separate nodes and turn.

Materials: iridescent thin-film coating on physically based glass, anisotropic brushed and
bead-blasted metal, baked ambient occlusion, a studio environment built from softbox light formers
(one prefiltered environment map, generated at load, no HDR download).

## How the lens shares the landing with the phone

Wide screens: hero copy left, phone right playing the walkthrough. The lens lies between them in
three-quarter profile, large, rear mount cropped off the lower left, front element aimed at the
phone. A hairline optical axis with tick marks runs from the front element to the phone, labelled in
mono (`SUBJECT 0.6 m · f/1.4`). The lens is a companion object that points at the phone: the eye
reads headline, then lens, then follows the axis to the phone.

Layering: phone under the canvas, canvas transparent, text above the canvas. That is what makes the
handoff possible: the real DOM phone is visible through the real 3D glass.

## The handoff (one viewport of scroll, fully scrubbed, reversible)

1. The lens swings to face the camera and slides onto the phone's axis. The front element is now a
   large ring of glass around the phone, the Calibrator's composition, in real 3D. Hero copy
   defocuses out line by line.
2. Dolly in. The front barrel passes the edges of the frame. Through the glass the phone goes soft
   (it is out of focus) and takes the coating tint. The iris stops down to a small heptagon framing
   the screen.
3. Focus pull. The iris opens past the frame, the tint clears, the phone snaps sharp at full size
   and its clip changes from the walkthrough to the first feature. The lens is now behind the
   viewer. The first group opener is already on the left.

No clocks, no travelling digits. One continuous camera move with nothing mounted or unmounted
mid-way, so it scrubs both ways at any speed.

## The tour: depth, not scroll

- Phone pinned right for the whole tour. Clips crossfade with a short focus breath.
- The left column does not scroll past. Each feature arrives from behind the focal plane (small,
  soft, dim), resolves line by line at the plane, holds sharp, and leaves toward the viewer (larger,
  soft). The visitor travels along the optical axis. A settle rule snaps the scroll out of any
  transition zone, so text at rest is always sharp.
- Feature number counts on change; a hairline rule draws under the kicker; body copy reveals by line.
- The progress control is a focus scale: the engraved distance scale of a lens ring, seen from above,
  sliding under a fixed orange index. One tick per feature, long ticks and labels at group
  boundaries, compressed toward the edges like a cylinder. It works at 11 or 24 ticks, can be
  dragged, clicked and keyed, and shows `07 / 24`.
- Groups are zoom steps. Each group opener is a bigger moment: the iris closes over the phone, the
  group numeral and title set large on the left with the list of features in that group, the zoom
  readout counts to the group's focal length (2.8, 4, 6, 9, 12 mm), and the iris opens on the first
  clip of the group.
- Closing: the move runs backwards. The camera pulls out of the glass and the lens settles back into
  profile beside the phone, with the calls to action and a large DVREN wordmark footer.

## Mobile

Below 900 px the phone is pinned in the upper half, centred; copy sits in the lower half with the
same depth transitions at shorter travel; the focus scale runs along the bottom edge within thumb
reach. The lens opens front-on above the headline and the handoff is the same dolly.

## Reduced motion and no WebGL

Reduced motion: a static page. Poster render of the lens in the hero, every feature an in-flow
article with its own phone, group headings as plain section heads, no pinning.
No WebGL or lost context: the same poster stands in for the canvas, the handoff becomes a
crossfade, iris cuts become crossfades. Nothing depends on the canvas to read the page.

## What changes from the Calibrator

Removed: clock face, travelling digits, the "Two minutes ahead" preview stop, the photographic
plate. Kept: DM Sans and DM Mono, the palette, mono kickers, two-line headlines, rocker keys,
ticks and knurling, the phone on the right, deep links, arrow keys, narration (as an optional
control in the tour bar, degrading to nothing when a feature has no audio).
New: fuller type scale (display 96 to mono 11), 8 px spacing scale, 12-column grid, group pacing,
focus-scale index, GSAP ScrollTrigger as the single scroll engine.

## References that shaped it most

1. Apple iPhone camera section, focal-length pill scale: progress as an optical scale.
2. Telepathic Instruments: one dark 3D object, parts named beside it in small type.
3. Oryzo: a single object between two blocks of type on a near-black ground.
