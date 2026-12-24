# Checker · round 2 · the bullet camera · "The Teardown" (`concept/playback`, `93b834d`)

Verdict: **REVISE**. A large step. The object is now unmistakably a CCTV camera wherever it is
whole, the landing no longer collides with itself at any desktop width I tried, and the first two
seconds are down from three discontinuities to one. What keeps it from approval: the landing shows
the camera in pieces, so the one frame the owner sees first is the one where it reads least; the
tilt I asked for in round 1 now carries the sunshield across the body copy between chapters; the
right half of the tour is still one picture at rest; and mobile and the two fallbacks each have a
visible fault.

| # | Dimension | R1 | R2 | One line |
|---|---|---|---|---|
| 1 | Reads as a CCTV camera at a glance, looks real | pending | **7** | Whole, it passes beside the photos at thumbnail size. On the landing it is parts. Shadows go peach. |
| 2 | Lens-to-phone handoff | 6 | **7** | The stack closes into a camera and the LED face becomes the dial. No contact, and the top half of a phone is empty throughout. |
| 3 | Tour choreography | 6 | **7** | The scroll is answered now. The tilt puts the sunshield under the copy. |
| 4 | Typography and spacing | 7 | **8** | The landing is re-set and reads as its own page. Small rail type and the slate content hold it back. |
| 5 | Flow and pacing at 23 | 6 | **7** | 14.7 screens, uneven acts handled. 23 holds, one picture on the right. |
| 6 | Craft | 5 | **6** | Most of round 1 fixed. New and remaining faults in section 7. |
| 7 | Performance and robustness | 7 | **7** | 25 of 25 again, console clean, posters on demand. Triangles over the brief's figure, resize still moves the reader. |
| 8 | Distinctiveness | 7 | **8** | Nothing else looks like this. The rail is still a progress bar with a Play key. |

Frames cited are in `checker/round-2/`.

## 1. What I ran

- The production server on port 3000 (build of 01:12 UTC; the two commits are stamped 01:17, so I
  take it as `93b834d`). Software WebGL, every frame taken only after the page stopped changing
  outside the phone.
- Whole scroll at 1440x900 (46 frames), 1280x720 (19) and 390x844 at device scale 2 (46).
  Reduced motion and no WebGL at 1440 and 390. No JavaScript. 25 random stops with large jumps,
  backward scrub, flick, nine wheel notches. Deep links, Tab order, arrow keys, slider keys, tick
  hover, drag, Play, Index, forced context loss. 1920x1080, 1024x768, 900x600, 820x1180, a resize
  in place. Transferred bytes, layout shift, a recording of the load. Other routes.
- Dimension 1 was scored the way the owner's side asked: page renders and the Blender stills set
  beside photos 01, 02, 03, 04, 08, 10, 12, 14 and 40 from `.reference/hardware/`, at full size
  and at 96 px high. Those photos may not be committed, so the composite with photos stays in my
  scratchpad (`/tmp/claude-0/s/448601761699/scratchpad/r2/d1-side-by-side.jpg` and
  `d1-thumbnails.jpg`; it will not survive a restart). Frames 07 and 08 are the same comparison
  with only your own renders.
- Frame rate was not scored.

## 2. Round 1 demands: what landed

| Round 1 demand | Result |
|---|---|
| 1 Landing collisions; headline at 1920; callouts; Tab order | **Done.** Two lines at 1920 (frame 02), clear at 1024, 1280, 1440 (frames 01, 03). Hero keys now come before the markers. Left over: marker 01 is behind the phone and 02 is cut by its edge at every desktop size. |
| 2 Tour answers the scroll; part seen to seat; counter; tick targets; Tab to footer | **Half.** Inside a hold 4.7% of the copy column now changes (rule and drift), against 0.0% before. Ticks have a 19 x 52 hit area. The counter can be seen. Each transit tilts the camera (frame 16). But see sections 5.1 and 5.2. Tab to footer declined: I accept the reason. |
| 3 Handoff ends whole; pane becomes a carrier | **Mostly.** The LED face is whole round the phone when the opener arrives (frame 11). The pane has a frame (frame 10). No contact yet. |
| 4 Mobile and fallbacks | **Partly.** Per-act stills and a play control under reduced motion, Close stays put in the mobile Index. Not done: top half in the handoff, phone legibility (enlarge declined, phone 184 px), no-WebGL mobile still. New fault under reduced motion on mobile. Section 7. |
| 5 First two seconds | **Mostly.** No entrance replay. Still and canvas agree to within a few pixels at rest. Tick posters on demand: images on a cold landing went from 982 KB to 100 KB. One cut remains: section 3.3. |

## 3. Dimension 1: reads as a CCTV camera at a glance (7)

### 3.1 The comparison

Beside the photos, at thumbnail size, the assembled camera passes. The closing (frame 17), the
whole still and the Blender render sit among the Hikvision, Dahua, Reolink and Axis shots without
standing out as something else: white tube, black face, sunshield, arm, round base, pigtail. The
docked face (frame 11) beside photo 14 (two rings of through-hole LEDs) is the closest match on
the page, and the mid-transit view (frame 14) is the best single image of the object: face,
LEDs, light sensor, bezel screws, engraved lens. Against the "what a from-memory model gets
wrong" list in your own notes it holds up: LED board as an annulus round the lens, light sensor
present, thin slotted sunshield that overhangs, a real bracket joint, a split pigtail. One thing
to check: your notes record no fins in any photo, and the tube has a ribbed rear section.

So the cap at 6 does not apply. What keeps it at 7:

### 3.2 The landing shows it in pieces

Frames 01 and 03. The first thing a visitor sees is a white ribbed cylinder, a black ring, a ring
of LEDs on edge, a curved sheet and some small black parts. Someone who knows cameras will get
it. A layperson gets "a device taken apart" and needs the headline to finish the thought. The
bracket, which does a lot of the work in every photo, is behind the phone at 1440 and 1280 (it
shows at 1920, frame 02, and that frame reads better for it). This is the frame the owner sees
first, and it is where the object reads least.

### 3.3 The whole camera is never shown at first paint

Frames 05 and 06. The still that paints first is the exploded stack. The canvas's first frame is
the camera assembled and tucked behind the phone, where only the tip of the sunshield and the
bracket show. So a cold load goes: exploded still, cut, compact camera hidden behind the phone,
then it comes apart to where the still was. That is the one discontinuity left in the first two
seconds, and the "whole for a moment" beat does not show a whole camera.

Stronger: let the first paint be the whole camera on the landing's diagonal (the closing pose,
frame 17). The still matches the canvas's first frame, the visitor has a second to read "CCTV
camera", and then it takes itself apart into the table of contents. The same still serves
reduced motion and no WebGL on the landing, where the exploded one reads worst.

### 3.4 Shadows go peach

Sampled from frames: the lit side of the housing is neutral (237, 236, 234). The shaded side is
(209, 195, 185) and the sunshield in the docked view is (181, 161, 147). Your Blender still's
shaded side is (217, 215, 212). The warm cards are acting as fill, and a white camera with
flesh-toned shadows is the first thing that says render. Keep the orange to a thin rim. Neutral
or slightly cool fill.

### 3.5 Every whole view is cut

At the handoff's best moment the face is under the rail (frame 09). In the closing the face is
cut by the bottom of the frame (frame 17). On a phone the face is in the corner (frames 20, 23).
Give one frame on each screen where the complete silhouette is inside the frame.

### 3.6 Smaller

- The lens glass is still black with a magenta sliver. Seen large in frame 14 it is the weakest
  surface on an otherwise convincing face.
- The label plate on the tube is blank, on the page and in Blender. A grey printed line on the
  sunshield or body side, as in photos 01 and 40, is cheap and reads as real.
- The teal sheen on the window (frame 12) is good and sits in the same place in every hold.
- 167,528 triangles drawn (model 156,740) and 81 draw calls. The brief says about 150k. You set
  your own ceiling at 170k; say so in `CONCEPT.md` and say why, or bring it back.

## 4. Dimension 2: the handoff (7)

Better in the three ways I asked. The stack closes into a camera by 0.45 to 0.55 (frame 09),
large and plainly CCTV. It swings behind the phone and the two LED rings become the dial, whole,
at the moment the opener's copy arrives (frame 11): that is the Calibrator's composition
re-formed, with an object nobody could mistake. The pane is now a framed carrier with the old
picture on one side and the new on the other (frame 10). Backward scrub matches forward.

Still short:

1. **No contact.** The camera arrives behind the phone and stops. Nothing settles, nothing
   answers on the phone. The rail was the thing that used to arrive; it is now there from the
   first frame, so the end of the handoff has lost its only punctuation.
2. **Mobile.** Frame 21: the top half of the screen is empty from 0.25 to 0.8 of a viewport, as
   in round 1. The camera is bigger and reads, but it does its work in the bottom-left corner.
3. **The best frame is under the rail** (section 3.5).

## 5. Dimensions 3 and 5: the tour (7 and 7)

Holds up: copy at rest at all 25 random stops, page never moved by itself, entrances unchanged
and good, 14.7 screens for 23 chapters in acts of 4, 8, 5, 3 and 3, act openers list their
chapters and a tally, the eight-chapter act lists cleanly in two columns.

### 5.1 The tilt carries the sunshield under the copy

Frames 13 and 14, taken at rest in the middle of a transit. The camera tilts off-axis, as I
asked, and its sunshield sweeps into the copy column: "many", "and", "recorded" in one, "text"
and "your" in the other are light grey on a pale sheet and cannot be read. A transit is 0.24 of a
viewport against 0.2 for a hold, so a visitor who stops at random is in a transit more often than
not, and the tilt is widest in the middle of it. The same happens at 1024 at rest (frame 18, "for" on the sunshield's rim) and badly at
820x1180 (frame 19, the wall base over "recordings for each"). Tilt it the other way, or bound
it, so that at no scroll offset does any part of the object enter the copy block's box. I will
test this at random offsets, not only at holds.

### 5.2 One picture on the right, 23 times

Frame 15 is six holds from chapter 2 to chapter 23. Measured against chapter 2, the object's
visible area differs by 1% at chapter 4, 7% at chapter 10, 12% at chapter 17 and 23% only in the
last act. The parts that seat during the tour seat inside the housing or behind the phone. The
assembly a visitor can see is finished by 0.55 of the first viewport; after that the camera nods
once per chapter, the same nod each time (frame 16).

The landing promises more than this: five numbered markers on the axis, one per act, each on its
group of parts. Honour that. One seat event per act that changes what is seen at rest, so that
act 3 does not look like act 1: the window and its sheen arriving, the bezel, the sunshield, the
bracket and pigtail coming into view. Keep the LED face from the first act, because that is what
says CCTV. Five states at rest and a nod between chapters would be enough.

### 5.3 Smaller

- **The slate.** Twelve of 23 chapters show "Recording to come" with lines such as
  `/(tabs)/home (Retention view)`. A slate is the right idea. Route strings are capture notes for
  you, not for a visitor. Say what the screen will show, in the page's voice.
- **Play** still toggles and untoggles on the last chapter.
- The closing transit is still 0.9 of a viewport without words.
- Rail names for other acts are still 11.2 px at 4.45 to 1, and in most holds two of them sit over
  the white bracket under the phone (frame 12, `03 REPORT`, `04 TEAM`).

## 6. Dimensions 4 and 8: type, and whether this is its own page (8 and 8)

**The Calibrator test.** Frame 04: both landings with the 3D object hidden. They cannot be
confused. The Calibrator has a three-line title-case headline at 72 px, keys beneath, nav on the
left, a Listen control and an empty right half. This has a two-line headline at 107 px with a
run-in, keys on the lede's row, nav on the right, the axis drawn across the frame with numbered
markers, a rail with five act names along the bottom and a phone playing on the right. Same
family at a glance (the face, the orange, the keys), different page. The cap does not apply.

Type as measured at 1440: headline 106.6/95.9 at -0.055em, run-in 21.6, act word 135, chapter
headline 67.7, body 19.4/29.2 on 479 px. The landing is the best-set frame the concept has had,
and at 1920 (frame 02) it is better still.

Holding it at 8: the rail's small type (above); the slate content; the mobile kicker wrapping to
two lines with a hanging slash (frame 20); the headline cut off under reduced motion on a phone
(section 7). On distinctiveness: the rail is still the least original part of the page.

## 7. Dimension 6: craft (6)

Fixed since round 1: landing collisions at four widths, headline at 1920, entrance replay, still
registration, tick targets, hero Tab order, mobile Index Close, stills per act and a play control
under reduced motion, double-exposed screens (the page never held more than one chapter layer in
111 settled frames).

Open, most serious first:

1. **Object over copy between chapters** (section 5.1; frames 13, 14, 18, 19).
2. **Reduced motion on a phone: the headline is cut off** at "From requ" (frame 24). The copy
   column is held to about 250 px and the first line runs out of it.
3. **No WebGL on a phone:** the still is a stray fragment at the left edge, a board corner and
   the rear cap, on the landing and through the tour (frame 25). Its box is 390 px wide at
   x = -313.
4. **Reduced motion, closing, desktop:** the whole-camera still lies over the lede and under the
   second key, and is cut flat by the section's edge (frame 26).
5. **Phone on mobile:** 184 px wide, 47% of the screen (frame 22). You declined enlarge. Then
   the phone has to grow: under reduced motion the same screens are shown at about 230 px and can
   be read. In the tour the ring is cut by the edge anyway; a 230 px phone costs nothing.
6. **Still to canvas cut on load** (section 3.3).
7. **Resize still moves the reader:** chapter 6 became chapter 9 when 1440x900 became 1100x700
   (frame 28 is where it landed).
8. Markers 01 and 02 hidden or cut by the phone on the landing (frame 01).
9. At the end of the page the closing copy still scrolls up through the logo, and under reduced
   motion every heading passes under the transparent header (frame 26).
10. Mobile: the phone's top edge touches the key row on the landing (frame 20); the transport's
    last two act numbers are cut ("0", "0").
11. 900x600 gives a 131 px phone. 820x1180 has the fault in frame 19.
12. `CONCEPT.md` still describes the lens: nine parts, 97k triangles, 628 KB. The owner will read
    it.

## 8. Dimension 7: performance and robustness (7)

- 25 random stops: one copy block at rest each time, page never moved, never more than two
  screen layers. Flick, notches and deep links correct. Other routes 200 with clean consoles.
- Console: nothing from the page at three sizes. One warning only after a forced context loss, as
  before; the canvas rebuilds.
- Cold landing, 14 s: 1.65 MB in 44 requests before video. Model 767 KB on the wire (1,455,196
  on disk), JavaScript 471 KB, fonts 284 KB (seven files from the root layout are still not used
  here), images 100 KB.
- The walkthrough is 7.58 MB: 1080x2348, 86.9 s, 698 kb/s, streamed into a phone 342 px wide. A
  720 px encode would roughly halve it and nobody could tell.
- Layout shift 0.004 (the lede re-wraps and the keys move a few pixels at hydration; visible in
  the load recording). Largest paint 280 ms locally.
- Draw calls 81, triangles 167,528, textures 10, programs 12.
- Scroll length 14.72 viewports at 1440x900.

## 9. Demands for round 3, in priority order

1. **Make the first frame say CCTV camera.** First paint and the canvas's first frame show the
   whole camera on the landing diagonal, then it comes apart (frames 05, 06 show today's cut;
   frame 01 is what a visitor is left with). Neutral shadows on the housing. One uncut view of
   the whole camera at the handoff, at the close and on a phone (frames 09, 17, 23).
2. **Keep the object out of the copy at every scroll offset.** Frames 13, 14, 18, 19. I will stop
   at random offsets and check the copy block's box against the canvas.
3. **Give the tour five pictures, not one.** Frame 15. One visible seat event per act, so the
   markers on the landing mean something. Add contact at the end of the handoff (frame 11 is
   where it should be felt).
4. **Mobile and the fallbacks.** Use the top half in the handoff (frame 21). Phone at 230 px or
   more in the tour (frame 22). Fix the cut headline under reduced motion (frame 24), the stray
   still without WebGL (frame 25) and the closing still under reduced motion (frame 26).
5. **Finish.** Re-seat on resize (frame 28). Slate copy for visitors. Play on the last chapter.
   Rail names legible and clear of the bracket (frame 12). A 720 px walkthrough. Triangles at
   150k or a stated reason. `CONCEPT.md` rewritten for the camera with current numbers.

## 10. What I will repeat in round 3

All of section 1; the photo comparison again with whatever the first paint has become; the
one-second read on the landing at 1280, 1440 and 390; random offsets checked for object over
copy; the six-hold comparison; the two-offset comparison inside a chapter; random stops at all
three sizes; the load recording; cold transfer.
