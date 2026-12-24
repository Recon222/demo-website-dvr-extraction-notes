# Checker · round 3 · the camera that builds itself · "The Teardown" (`concept/playback`, `ab33187`)

Verdict: **REVISE**. The two ends of the page are now right. It opens on a whole white bullet
camera that nobody could take for anything else, the canvas takes over in the same pose, the
whites are neutral, and the closing shows the whole camera clear of the copy. Nothing collides with
the copy at any of 75 random offsets. Resize, Play, the slates and the weight are all fixed.

What stops approval is the middle. For 17 of the 23 chapters the object on screen is a plain white
hoop round the phone. It does not read as a CCTV camera, the build it is meant to show happens
behind the phone, and set beside the base Calibrator it is the same picture: a ring behind a phone.
Three smaller faults are blockers on their own: a closing key under the phone on mobile, no camera
at all on the reduced-motion landing, and no camera anywhere on a phone with reduced motion.

| # | Dimension | R2 | R3 | One line |
|---|---|---|---|---|
| 1 | Reads as a CCTV camera at a glance, looks real | 7 | **8** | First paint and closing pass beside the photos at thumbnail size. The tour does not show a camera until act 4. |
| 2 | Lens-to-phone handoff | 7 | **7** | No cut at load any more. It now ends on an empty hoop, with no contact, and most of the stage empty on the way. |
| 3 | Tour choreography | 7 | **7** | The tilt and its collisions are gone. The parts that arrive go where the phone hides them. |
| 4 | Typography and spacing | 8 | **8** | Holds up and is its own page. Mobile lost its lede; small faults on the rail and the kickers. |
| 5 | Flow and pacing at 23 | 7 | **7** | 14.2 screens, Play runs to the end. Three pictures at rest, not five, and the first lasts 17 chapters. |
| 6 | Craft | 6 | **7** | Most of round 2 fixed. Three new or remaining faults I count as blockers, section 7. |
| 7 | Performance and robustness | 7 | **8** | 75 of 75 offsets clean, resize holds, 153k triangles. The landing still pulls 3.2 MB of video unasked. |
| 8 | Distinctiveness | 8 | **7** | The landing is unlike anything else here. The tour has drifted onto the Calibrator's composition. |

Frames cited are in `checker/round-3/`.

## 1. What I ran

- The production server on port 3000: started 02:14 UTC on a build of 02:12, stills in `public/`
  written 02:12 to 02:13, commit stamped 02:21. I take it as `ab33187`. The working tree has
  uncommitted changes to seven files under `components/showcase/` and a dev server on port 3001;
  neither is mine and neither is what I judged. I started no server.
- Whole scroll at 1440x900 (45 frames), 1280x720 (19), 390x844 at device scale 2 (45). No frame
  with more than one copy block painted or more than two layers on the phone.
- 75 random offsets with the object checked against the copy: 25 at 1440x900, 20 at 1024x768, 15
  at 1280x720, 15 at 390x844. My first run flagged four at the Setup opener; that was my test
  measuring the heading's block box, which is 720 px wide for a 180 px word. Re-run against the
  ink of the text: zero object pixels inside the copy at all 75, copy at rest, page never moved.
- Reduced motion and no WebGL at 1440 and 390. Load recording at 1440 and 390. 1920x1080,
  1024x768, 900x600, 820x1180, a resize in place. Tab order, arrow keys, slider keys with focus
  set on the slider, tick hover, drag, Play (mid-tour and on the last chapter), Index, forced
  context loss, deep links, other routes. Transferred bytes by CDP, landing and whole scroll.
- Dimension 1 as the owner's side asked: first paint, landing at rest, closing, `still-whole.webp`
  and the Blender still set beside photos 01, 02, 03, 04, 10, 14 and 40 from
  `.reference/hardware/`, at full size and at 96 px high. The composites with photos stay in my
  scratchpad (`/tmp/claude-0/s/448601761699/scratchpad/r3/d1-side-by-side.jpg` and
  `/tmp/claude-0/s/448601761699/scratchpad/r3/d1-thumbnails.jpg`; they will not survive a restart).
  Frames 04 and 05 are the same comparison with only your own renders.
- The Calibrator test twice: landing with the 3D hidden (frame 03), and this time also the tour
  with the 3D shown (frame 27), because that is where the two now meet.
- Console: clean in every pass. The only entries are Chrome's own "GPU stall due to ReadPixels"
  notes, which my screenshots cause under software WebGL (there is no `readPixels` in the page),
  and one aborted walkthrough request when a deep link leaves the landing.
- Frame rate was not scored.

## 2. Round 2 demands: what landed

| Round 2 demand | Result |
|---|---|
| 1 First frame says CCTV camera; neutral shadows; one uncut view at the handoff, the close and on a phone | **Done at load and close.** Frames 01, 30, 14. Shade side of the housing now (184, 183, 181), was (209, 195, 185). Not done: the handoff view is still cut by the rail and the phone (frame 06), and a phone shows under half the camera (frames 15, 28). |
| 2 Object out of the copy at every offset | **Done.** 75 of 75. No tilt in the transits. |
| 3 Five pictures, one visible seat event per act; keep the LED face from the first act; contact at the end of the handoff | **A third.** Three pictures can be told apart on screen, not five (section 5.1). The LED face was not kept: it arrives with act 4, before chapter 18. No contact. |
| 4 Mobile and fallbacks | **Mostly.** Headline wraps under reduced motion (frame 20), narrow still without WebGL (frame 22), closing still below the copy (frame 31). Phone is 200 px, I asked for 230. Top of the screen is still empty in the handoff (frame 32). New: sections 7.1 to 7.3. |
| 5 Finish | **Done**, bar two: resize holds the chapter (4.12 before and after), slates read as copy, Play reaches the closing and releases, walkthrough 3.82 MB at 720 px, 153,260 triangles drawn, `CONCEPT.md` current. Left: the rail's label row is not opaque (frame 26) and the names are still 4.45 to 1. |

## 3. Dimension 1: reads as a CCTV camera at a glance (8)

### 3.1 The comparison

Frame 01 is the first paint at 1440. White tube, black face ring, two rings of LEDs round a lens,
a sunshield, a knuckle and an arm. Set in a row with the Hikvision, Dahua, Reolink and Axis
pictures at 96 px high it is one of them, and it is the most legible in the row because the face
is turned to the viewer. The closing (frame 14) is the same camera, whole, clear of the copy and
of the phone's left edge. The still and the canvas agree: the load recording (frame 30) shows no
cut between them, at 1440 or at 390 (frame 28). This is what round 2 asked for and it is done
well.

Against the photos, what still marks it as a render: the housing is one smooth unbroken surface
(the real ones have a seam, a label plate, a screw, a cable gland), and the ribbed band at the back
reads as the thread of a jar lid at this angle. The Blender still has contact shadow and a floor;
the page has neither, so the camera floats. None of this stops the read. It is the difference
between 8 and 9 on "looks real".

### 3.2 Where it stops reading

The dimension is "at a glance, to a layperson". At a glance on the landing and the closing: yes.
At a glance anywhere between offset 0.5 and offset 9.6 of a 14.2 screen page: no. Frame 12 is six
holds; the first three are what a visitor looks at for chapters 1 to 17. Shown that crop cold,
nobody would say camera. Section 5 has the detail, and it is the reason this is not a 9.

### 3.3 Smaller

- At rest the landing is the laid-out view (frame 02). That is fine now that the whole camera
  comes first. Marker 02 is behind the phone and cannot be seen (its box runs from x 985 to 1058,
  the phone from 983). Four markers show, the kicker says five acts.
- At first paint the lower edge of the second key sits on the top edge of the housing (frame 01,
  "Join the beta" at y 467 to 513, housing edge behind it). It lasts until the canvas moves.
- On a phone the camera at rest shows its face cut by the left edge and the rail, and its body
  behind the phone (frame 15). It reads, but it is under half the object.

## 4. Dimension 2: the handoff (7)

Better: one continuous move from first paint, and shorter (0.76 of a viewport, was 0.86).

Worse than round 2 in the place that matters. In round 2 the handoff ended with the two LED rings
whole round the phone, and I wrote that nobody could mistake it. It now ends on the empty body: a
white hoop (frames 08, 29). The move that should say "the camera turns to face you and the phone
is what it sees" says "a ring arrives".

1. **The end state is a hoop.** Frame 08.
2. **No contact, again.** Nothing settles and nothing answers on the phone when it arrives.
3. **Empty stage.** At 1440 the hero copy is gone by 0.30 and the opener's copy arrives at about
   0.70. Between them the left 60% of the screen is black, and the camera is cut by the rail and
   the phone (frame 06) and then by the right edge (frame 07). The whole camera is on screen at
   0.0 and never again until the closing. On a phone the top 40% is empty from 0.30 to about 0.70
   (frames 16, 32); round 2 asked for that to be used.

## 5. Dimensions 3, 5 and 8: the tour (7, 7 and 7)

Holds up, and some of it is new: nothing enters the copy at any offset, copy is at rest at every
random stop, the scroll is answered inside a hold (4.7 to 5.3% of the copy column changes between
two offsets in one chapter, frame 13), parts come in from the right edge, the act openers and their lists
are good, Play runs through the last chapter to the closing, 14.19 screens.

### 5.1 Three pictures, and the first lasts 17 chapters

Frame 12, right half of the stage, phone masked, share of pixels that differ:

| | ch 2 | ch 8 | ch 13 | ch 18 | ch 20 | ch 23 |
|---|---|---|---|---|---|---|
| against chapter 2 | 0 | 0% | 4% | 16% | 24% | 30% |

Chapters 1 to 12 differ from each other by 0 to 1%. Act 3 differs from them by 3 to 4% (a grey
motor box and a knob at the phone's edges). The picture changes at the act 4 opener, when the LED
rings arrive (frame 10), and again at chapter 20, when the bezel does (frame 11 is the last act). So there are three pictures on screen: a
hoop for 17 chapters, an LED ring for 2, a dark face for 4. The build describes five; a visitor
sees the first for three quarters of the tour.

The cause is geometry, not effort. The camera sits face-on and concentric behind a 342 px phone.
Everything that goes into the bore (boards, lens, iris) is behind the phone the moment it seats.
Only parts that are rings or stick out can ever be seen, and those were scheduled last. What does
show in acts 1 to 3 is the corner of a green board and a grey box poking past the phone's edge
(frame 09), which is the "debris behind the phone" of round 1 again.

### 5.2 It is the Calibrator's picture

Frame 27: two Calibrator chapters above, two Playback chapters below. Copy left, phone right, a
ring behind the phone. One ring is a dark tick dial and the other a white hoop, and that is the
whole difference a visitor would name. In round 2 the same composition was carried by an LED face
that only this concept has. Without it, for 17 chapters, the two concepts share a tour. The lane
rule is "no ring as the progress control" and the hoop is not a control, so the letter is kept;
the look is not. The landing test still passes clearly (frame 03: different headline setting,
different layout, rail, axis and markers), so this caps dimension 8 at 7 rather than 6.

What the best published work does here: Apple's closer-look viewer keeps the object whole and
turns it to present each feature
(<https://mobbin.com/sites/sections/80cb9fed-b65f-489a-9dba-553e002b3623>); Ghost puts the phone
beside the hardware, never on top of it, and ties them with labelled lines
(<https://mobbin.com/sites/sections/a386536b-4f0d-4c0a-b502-87c6aa6512b1>); Square sets the
handheld whole beside its copy
(<https://mobbin.com/sites/sections/a8569e5d-3de7-486d-8963-073da3faf341>). In none of them is the
product reduced to an outline round something else.

### 5.3 What I am asking for

Either route is acceptable; the outcome is what I will measure.

- **Outside first.** What says CCTV is on the outside: LED rings, bezel, window, sunshield, arm.
  Seat those in acts 1 to 3 and let the inner parts be the later, quieter events, or
- **Move the camera off the phone's centre**, three-quarter, so the bore and what seats in it can
  be seen, with the size still capped to the room you have.

Measures for round 4: the right half of any hold from chapter 1 on, cropped and shown at 96 px
high, reads as a CCTV camera beside the photos; each act differs from the one before by 10% or
more at rest; no part shows only as a corner past the phone's edge; and frame 27 retaken does not
look like one page.

### 5.4 Smaller

- Twelve of 23 chapters are slates. They read properly now ("Recording to come", the screen's
  name, what it will show). Pacing cannot be judged finally until the recordings exist; that is
  the owner's dependency, not a fault of the build.
- The closing transit is still 0.9 of a viewport without words.

## 6. Dimension 4: type and spacing (8)

The landing is its own page (frame 03) and the setting is good: sentence-case two-line headline,
lede and keys on one line, act words large, chapter titles at 68 px over a 19 px body, the big dim
numeral behind. It works at 1024 (frame 24), 1280 (frame 25) and 1920.

Short of 9:

- **Mobile has no lede** (frame 15). The one sentence that says what the product does was dropped
  to make room for the phone. "DVR extractions. From request to report." and two keys is not
  enough for a first visit. The kicker takes two lines; give one of them back.
- Kickers that wrap end the first line on a separator: "DVR EXTRACTION NOTES / IOS /" (frame 15),
  "23 SETUP AND SECURITY /". Break before the slash or drop it at the wrap.
- On the mobile rail the act numbers 04 and 05 are clipped to "0" and part of a 4 (frame 15,
  bottom right).
- Rail names for the other acts are 11.2 px at 4.45 to 1, as in rounds 1 and 2.

## 7. Dimension 6: craft (7)

Fixed since round 2 and checked: reduced-motion headline on mobile, narrow still without WebGL,
closing still under reduced motion, resize in place, Play on the last chapter, slate copy, first
paint matching the canvas, tick targets, Index focus and Escape, slider keys (ArrowRight,
ArrowLeft, PageDown, End, Home all move and keep focus on the slider).

Open, the first three are blockers:

1. **Mobile closing: "Try the demo" is under the phone** (frame 18, and frame 22 without WebGL).
   The key is at x 145 to 280, y 342 to 386; the phone starts at x 170, y 358. Three of four
   probe points on the key hit the phone's video. Only its left 25 px and its top 16 px are clear.
2. **Reduced motion, 1440: no camera on the landing** (frame 19). The note with this round says
   reduced motion shows the whole camera at the landing and the closing. On the served build the
   landing's still is `display: none` and the only still shown is the closing one, 16,900 px down
   (frame 31). The lower left of the landing is empty.
3. **Reduced motion, 390: no camera anywhere.** `.pb-lens` is `display: none`, the closing still
   never loads (natural width 0). A phone user with reduced motion never sees the object the page
   is named for (frame 20).
4. **No WebGL, desktop** (frame 21). The act stills show parts lying apart at the lower left, a
   lens loose in mid-stage and more behind the phone, dimmed. They do not match the live tour and
   they look like the round 1 debris. Whatever section 5.3 produces, the stills should be that.
5. **900x600** (frame 23). A short landscape window gets the stacked layout: phone 142 px wide in
   the corner, unreadable, with two thirds of the stage empty. Use the side-by-side layout when
   the viewport is wider than it is tall.
6. **The rail's label row is not opaque** (frame 26). The solid ground starts at about y 856; the
   names sit at y 838 to 849, in the fade. At offset 0.30 the housing passes under them and
   "02 ON SCENE" cannot be read.
7. Phone on mobile is 200 px (frame 17). Form screens read; helper text is at the limit. I asked
   for 230, and a chapter leaves about 100 px of empty stage above the phone.

## 8. Dimension 7: performance and robustness (8)

- 75 of 75 random offsets clean; no double exposure; page never scrolled by itself.
- Resize in place keeps the chapter. Forced context loss recovers. Deep links land
  (`#time-calibration`, `#features`, `#act-on-scene`, `#try-dvren`, `#import`). Other routes 200.
- 153,260 triangles and 81 draw calls at most, 10 textures, 12 programs; pixel ratio 1 at 1440 and
  1.75 on the phone profile. Layout shift 0.004.
- Cold landing before video: 1.59 MB in 43 requests (model 742 KB, script 471 KB, fonts 284 KB,
  images 62 KB). Was 3.0 MB in round 1.
- **The walkthrough is `preload="auto"`.** Within 3 s of load the browser had taken 3.21 MB of its
  3.82 MB (73 of 87 seconds buffered). So the real cold landing is about 4.8 MB before the visitor
  has done anything, and a visitor who scrolls at once pays for 70 seconds they will not see.
- Whole scroll: 7.27 MB by finished requests, which matches your 7.3. That count leaves the
  walkthrough out, because its request is cancelled on leaving the landing and never finishes;
  with what it had already taken the page is about 10.5 MB. Fonts at 284 KB are now the third
  largest item on the landing.

## 9. Demands for round 4, in priority order

1. **Show a camera for the whole tour, not a hoop.** Frames 12, 09, 27. Section 5.3 has the two
   routes and the four measures. This one demand moves dimensions 1, 2, 3, 5 and 8.
2. **Finish the handoff.** Frames 06, 07, 08, 32. End on the face with a contact the phone
   answers; do not leave 60% of a desktop stage or the top 40% of a phone empty for 0.4 of a
   viewport; one view of the whole camera on the way that is not cut by the rail.
3. **Mobile and small windows.** Frames 18, 15, 17, 23. Closing key clear of the phone. Lede back
   on the landing. Act numbers on the rail not clipped. Phone at 230 px or a reason. Side-by-side
   layout at 900x600.
4. **The two fallbacks.** Frames 19, 20, 21. The whole camera on the reduced-motion landing at
   1440 and at 390, and at the 390 closing. No-WebGL act stills that show the tour's own picture.
5. **Finish.** Frames 26, 01, 02, 15. Rail label row on solid ground and its names at 4.5 to 1 or
   better. Marker 02 out from behind the phone. Second key clear of the housing at first paint.
   Kickers that do not end a line on a slash. Walkthrough loaded as metadata plus its opening
   seconds, not 3.2 MB up front.

## 10. What I will repeat in round 4

All of section 1. The six-hold table and the 96 px crop test from section 5.3 on every act. Frame
27 retaken. The photo comparison on whatever the tour shows. Probe points on every key at the
mobile landing and closing. Stills under reduced motion and without WebGL at both sizes, by
computed style as well as by eye. Random offsets against the copy at four sizes. Bytes in the
first three seconds, counted by data received.

## 11. My part in this

Round 2 asked for five pictures and, in the same paragraph, to keep the LED face from the first
act. The build took the first half and went the long way round: start from the bare body. That
reading was open to it, and my round 2 score table did not say which half mattered more. It is the
LED face. I have also now asked twice for the camera to be bounded to the room beside the copy,
and the face-on, concentric pose is the tidy answer to that; it is also what hides the build.
Demand 1 is written as outcomes so that neither route is closed.
