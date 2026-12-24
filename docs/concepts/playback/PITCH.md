# Pitch · "The Teardown" (lane: concept/playback) · revision 2

Revised after checker round 0. What changed is listed at the end.

## Thesis

A CCTV varifocal lens lies taken apart on its optical axis, and the axis ends in the phone: the
phone is the image plane. The visitor's scroll puts the lens back together around the phone, one
part per chapter, while a playback rail along the bottom shows where they are in the recording of
the job. The parts are the acts. When the last chapter is read the lens is whole.

## The object: one real camera

A 2.8-12 mm varifocal CS-mount lens with DC auto-iris, and the board it sits on. Nine parts on
one axis, from the scene to the image:

1. Front retaining ring, engraved `2.8-12mm 1:1.4 1/2.7" CS`
2. Front group (glass in its cell)
3. Zoom ring: knurled, `W ◂ ▸ T`, chrome lock lever
4. Iris unit: blades, the grey DC-iris motor box, pigtail and four-pin plug
5. Focus ring: knurled, `N ◂ ▸ ∞`, second lock lever
6. Rear group in the bare CS thread
7. C/CS adapter ring
8. IR-cut filter switcher (sliding carrier, cyan and clear windows, solenoid)
9. Sensor board

No IR LED ring and no sunshield: those belong to a bullet housing. Modelled in Blender from a
committed script, knurls in geometry, engraving as baked detail large enough to read end-on,
ambient occlusion baked per part.

## Landing: how the lens shares the frame with the phone

The axis runs out of the middle of the phone's screen toward the visitor, down and to the left.
Perspective does the work: the sensor board is small and sits behind the phone, each part
further out is larger, and the front ring is the biggest thing in the lower left of the frame,
below the hero copy. The stack is not squeezed into the gap between copy and phone; it uses the
depth in front of the page. The phone keeps playing the walkthrough the whole time.

Opening beat on load: the lens is whole for a moment, then takes itself apart along the axis
and rests. After that it draws only when something moves.

The callouts do not label anatomy. The parts are dealt to the acts from the sensor outward, and
each group carries its act's number and name (`01 Request` ... `05 Handover`) as a link that
jumps to that act. The stack is the table of contents.

## The handoff: an event that ends on the screen

Scrubbed by the scroll, in both directions:

1. Hero copy leaves. The lens swings from its diagonal onto the phone's own axis while the stack
   closes up, until the visitor is looking straight down the barrel and the parts are concentric
   rings around the phone. This is the Calibrator's dial re-forming, now as a real lens.
2. As it comes onto the axis, the IR-cut carrier slides across the phone's screen: a cyan pane
   crosses the display and the first chapter's clip is behind it. The image has changed because
   the filter changed, and it happens on the screen, which is where the eye already is.
3. The first act's parts seat and the rail rises.

## The tour: sequence

- Acts and chapters from the catalog; nothing is laid out for a fixed count. With one group, or
  today's eleven features, the same rules apply (parts are dealt across however many acts exist).
- Length: about 15 screens at 24 chapters in 5 acts (it is pinned by a test).
- The phone is pinned right. Clips crossfade.
- Scrubbed versus triggered: the lens and the playhead are scrubbed by the scroll. Copy and
  clips are triggered when the chapter being read changes, and then finish on their own, so copy
  is at rest wherever the visitor stops and the page never moves under them.
- Three tiers of entrance. Act opener: large one-word title, summary, the act's chapters as jump
  links, the lens tilts off-axis so its depth shows and the act's first part drops in. First
  chapter of an act: full line-by-line reveal with the rule drawing. Later chapters: a quicker
  change-over.
- A part advances on every chapter: the act's parts seat progressively across its chapters, and
  the zoom and focus rings click round one detent per stop in opposite directions.
- A large ghost numeral behind the copy rolls like a tape counter.
- Playback rail, fixed along the bottom of the tour: a segment per act with its name, a tick per
  chapter, a boxed playhead, a readout (`Act 02 · 07 / 24`; no clock times anywhere). Drag to
  scrub, hover a tick for the chapter's name and poster. A slider for the keyboard. Play runs the
  tour hands-free, a few seconds a stop, and any scroll input takes back control. The
  Calibrator's rocker is the previous and next key. Index opens every act and chapter on a sheet.
- Narration: steps back in this concept. Audio exists for eleven of the old slugs only, so the
  Listen control would be silent on most of a 24-chapter tour. The files stay in the repository.
- Closing: the phone stays and the whole lens rests beside it in the three-quarter product view,
  assembled. No macro glass shot.

## Mobile

Same idea, same order: copy in the top half, the phone centred in the lower half, the axis coming
out of the phone toward the lower left, rings around the phone in the tour. The phone does not
move between landing and tour. The rail becomes a transport bar: play, rocker, track, index.

## Reduced motion, no WebGL

Reduced motion is a plain document: stops in flow, a sticky phone that swaps posters, stills of
the lens. Without WebGL, or after a lost context, stills stand in the same boxes.

## What changed from revision 1

- Axis now ends in the phone and uses depth, not the gap between copy and phone.
- Handoff is a swing onto the phone's axis plus a filter slide on the screen, not a docking
  behind the phone and not an exposure wipe.
- One camera: IR LED board and sunshield removed, C/CS ring added.
- Copy is triggered, not scrubbed, and nothing snaps the page.
- Shorter: about 15 screens. A part moves on every chapter. Three tiers of entrance.
- Callouts name acts and jump to them. Ghosted neighbour titles cut.
- Play key added. Narration decision stated.
- Closing is the whole lens in product view, not a glass beauty shot.
