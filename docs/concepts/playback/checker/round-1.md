# Checker · round 1 · first pass · "The Teardown" (`concept/playback`, build `2c38ebd`)

Verdict: **REVISE**. This is a real first pass with one genuinely good moment (the whole lens at
the middle of the handoff, frame 06) and a tour that is robust where round 0 feared it would be
fragile. It is not close to approval: the landing collides with itself at three of the four
desktop sizes I tried, the tour barely answers the scroll, mobile and the two fallbacks are thin,
and the first two seconds of the page have three visible discontinuities.

| # | Dimension | Score | One line |
|---|---|---|---|
| 1 | Reads as CCTV, looks real | pending new object (materials and light today: 6) | The model is good. The page render is glossier and flatter than your own Cycles stills. |
| 2 | Lens-to-phone handoff | 6 | Scrubs cleanly both ways and has one real moment. Ends in a crescent and a cyan stripe. |
| 3 | Tour choreography | 6 | Always at rest, never snaps, but two thirds of the scroll moves nothing. |
| 4 | Typography and spacing | 7 | A coherent scale. The headline breaks into four lines at 1920x1080. |
| 5 | Flow and pacing at 24 | 6 | 15.2 screens and three tiers, but 24 chapters show one picture on the right. |
| 6 | Craft | 5 | Collisions, focus order, poster registration, mobile phone size, fallbacks. |
| 7 | Performance and robustness | 7 | 25 of 25 random stops clean, console clean. Eager posters, entrance replay, resize jump. |
| 8 | Distinctiveness | 7 | The diagonal and the whole-lens beat are a signature. The tour state is not yet. |

Frames cited below are in `checker/round-1/`.

## 1. What I ran, and two caveats

- The production server on port 3000 as it ran from 00:24 UTC (build `2c38ebd`), driven with
  Playwright and software WebGL. Whole scroll at 1440x900 (47 frames, every stop plus the handoff
  in steps of 0.1 and the closing in steps of 0.2), 1280x720 (19 frames) and 390x844 at device
  scale 2 (47 frames). Each frame was taken only after the page had stopped changing outside the
  phone (two identical masked screenshots 1.3 s apart, 5 to 17 s per frame here).
- Also: reduced motion and no WebGL (`--disable-gpu --disable-3d-apis`) at 1440 and 390; no
  JavaScript; 25 random stops with large jumps; backward scrub; a 2,600 px flick; nine single
  wheel notches; five deep links; Tab order; arrow keys; rail slider keys; tick hover; playhead
  drag; Play; the Index sheet; a forced context loss; 1024x768, 820x1180, 900x600, 1920x1080; a
  resize in place; `/?features=final`; the other routes; transferred bytes and layout shift.
- I did not score frame rate. Motion timing was judged from a 25 fps recording made without
  WebGL, where the DOM animates at full speed.
- **Caveat 1.** At 00:53 UTC the files under `public/showcase/` changed beneath the running server
  (three commits landed on the branch). From then the walkthrough poster and clip returned 404
  and the landing phone was black. My three scroll passes, the fallbacks, the random stops and
  the desktop interaction tests all finished before that. The eleven-feature pass, the mobile
  interaction test and the load recording ran after it; where I use those I say so, and I do not
  hold the black screen against the build.
- **Caveat 2.** The tree has moved on since `2c38ebd`. Check each finding against HEAD before you
  act on it; some may already be gone.

## 2. What I asked for in round 0 and at the gate, and what I got

| Asked | Got? |
|---|---|
| R0-1 Landing solved at scale, axis honest | **Yes at 1440.** The diagonal into the phone has the presence the dial had (frame 01). Open: it collides with the copy at other widths (section 6). |
| R0-2 Handoff visible, causal, ends on the screen, assembly front-loaded | **Partly.** Whole lens seats in the first 0.6 of a viewport and something crosses the screen. The pane does not read as a filter and the dock is an anticlimax (section 4). |
| R0-3 One real camera, no IR board, no sunshield | **Yes, and I was wrong to ask.** You built the box-camera lens well. The owner's reaction to a sibling's bare lens shows that an installer's read was the wrong bar and a layperson's is the right one. I withdraw the demand. The bullet camera reverses it and I will judge that in round 2. |
| R0-4 24 chapters bearable, lens working through all | **Half.** 15.2 screens, three tiers, no ghost list, no snap, behaviour at eleven, type table: all there. "A part advances every chapter" is in the code and invisible on the screen (frame 11). |
| R0-5 Earn "playback"; mobile; fallbacks | **Partly.** Play works and yields to input. Narration decision stated. Callouts name acts and jump. Mobile and fallbacks are still short (sections 7 and 8). Waveforms dropped with narration: agreed. |
| Gate 1 Closing over the copy | **Fixed** (frame 13). |
| Gate 2 Chapter hold loses the lens | **Mostly fixed.** The ring is round the phone (frame 09). It is cut off by about 140 px on the right and board corners poke out. |
| Gate 3 Mobile only solved in the chapter hold | **Improved.** Landing and closing now show an object (frame 15). Handoff still has an empty top half (frame 16). |
| Gate 4 Landing callouts broken | **Not fixed.** Section 6.1. |
| Gate 5 Long empty stretch in the handoff | **Fine on desktop** (copy is gone for 0.57 of a viewport and the lens owns it), **not on mobile.** |
| Gate 6 Phone shrank 14% | **Fixed.** 342 x 720 at 1440 (Calibrator 355 x 740), 273 x 576 at 1280. |
| Double-exposed screens; stacked copy after a jump | **Fixed.** No frame at rest shows either. |

## 3. Dimension 1: the object (pending), materials and light (6)

Not scored as an object: it is being replaced by the bullet camera. What carries over:

- **The model is better than its render.** `preview/lens-blender-assembled.png` shows satin
  anodised metal with broad soft gradients. On the page the same barrels are high-gloss black
  with hard white and orange stripes (frames 01, 06): clear coat over a small cube map of
  sharp-edged cards. It reads as lacquered plastic. Lower the clear coat, raise roughness, and
  give the cards soft edges, until the page frame matches your own Cycles still.
- **The glass is a black mirror with coloured stickers.** Frame 06: saturated magenta and cyan
  rectangles on an opaque disc, no depth, no iris, no inner elements, although the model has
  them. Glass in a lens is read by what you see inside it. Show the iris and the baffles behind
  a dark front element and keep the coating to faint round ghosts, not rectangles.
- **The chrome lock knobs are the brightest things on the page** after the phone (frames 08, 09).
  The eye goes to a knob. Satin nickel, or smaller.
- **The grey motor box reads as a placeholder block** (frames 01, 08), and the green board
  corners that stick out behind the round barrel in the docked view read as rendering faults
  (frame 09, at 880,210 and 910,690).
- **Two lighting worlds, still.** The phone casts nothing on the lens and the lens nothing on the
  phone. In frames 08 and 09 the phone is a sticker on a render. A soft dark falloff on the
  object where the phone stands in front of it would seat it.
- Black on `#09090b` relies entirely on rim light. In the closing (frame 13) the lens is drawn
  by stripes of highlight on black and has no body between them. See section 10 on the colour of
  the new housing.

## 4. Dimension 2: the handoff (6)

What works: scrubbed by the scroll, identical forwards and backwards (I compared 0.75, 0.55 and
0.35 in both directions), no dead ranges across nine single wheel notches, no pop. Frame 06 (0.55
of a viewport) is the best frame on the page: the lens whole, large, engraved, aimed at the
visitor with its tail in the phone. That is a moment.

What does not:

1. **It ends in an anticlimax.** Frame 08, the act opener the handoff delivers you to: the lens
   is a crescent behind the phone with a chrome knob at the left, a grey block cut off by the
   right edge and a board corner at the top. The pitch said "the Calibrator's dial re-formed".
   The dial does not re-form until chapter 1, a third of a viewport later (frame 09). The
   handoff's last frame should be its best, and it is its weakest.
2. **The pane reads as a light sweep.** Frame 07: a soft cyan band with a bright leading line
   crossing the screen. No frame, no second window, no hard top or bottom, nothing that ties it to
   the camera. "The image has changed because the filter changed" is stated in `CONCEPT.md` and
   not shown.
3. **Nothing is felt at contact.** The rail and the opener copy arrive, the lens is already
   there. No settle, no click, no moment where the phone and the object become one thing.
4. **Mobile.** Frame 16: for the whole handoff the top 48% of the screen is black. The lens
   assembles in the bottom-left corner under the visitor's thumb.

## 5. Dimensions 3 and 5: the tour (6 and 6)

What works, and it is not small: copy is at rest at every one of 25 random stops, the page never
moved by itself, never more than two screen layers, deep links land on the right stop, a
2,600 px flick lands clean. Entrances are quick and masked by line (frame 30, 10 fps: about
0.45 s from first pixel to rest). The three tiers are real. The rail is a proper slider.

What does not:

1. **The scroll is dead inside a chapter.** I compared settled frames at 1.46 and 1.60 (126 px
   apart, inside chapter 1's hold): 0.0% of the copy column changed, 0.2% of the lens, and the
   playhead moved a few pixels. Then at one threshold everything swaps. A chapter is 0.44 of a
   viewport; for about two thirds of it the visitor's hand produces nothing. This is what the
   owner called static text, arrived at from the other side: I asked for triggered copy in round
   0 and you delivered exactly that, so this one is partly mine. The fix is not to scrub the
   headline. Keep the headline triggered and give the scroll a continuous secondary response on
   the left: the rule drawing across the chapter's span, the counter rolling with the offset, a
   few pixels of drift. Every 100 px of scroll should move something the eye can find.
2. **"A part advances on every chapter" cannot be seen.** Frame 11 is four settled offsets across
   two chapters. The only difference is a chrome knob 15 degrees further round. Parts seat along
   the axis, and the tour looks down the axis, so the travel is invisible by construction. Either
   the object tilts off-axis during each transit so the seating shows and returns end-on for the
   hold (you already do this at act openers), or the tour view is never fully end-on.
3. **One picture, 24 times.** Frames 09 and 10 are eleven chapters apart. Same left template,
   same crescent with `2.8-12mm`. Act openers are the only relief. By the third act the right
   half of the page has stopped giving information.
4. **The ghost numeral is invisible.** It is `rgb(16,16,19)` on `#09090b`, about 1.07 to 1, 446 px
   tall. On most screens it is not there. Make it a visible part of the design or remove it; at
   present the "tape counter" is a cost with no effect.
5. **Tick hover targets are 1 px wide** (`.pb-tick` measures 1 x 12). The preview card is good
   (frame 22) but you have to hit a hairline to get it. The whole slot between ticks should be
   the target.
6. **Rail legibility.** Inactive act names are 11.2 px mono at 4.45 to 1. They sit over the lens
   in later acts (frame 10, `04 REPORT` and `05 HANDOVER` on the part under the phone). Raise the
   contrast and keep the lens out from under the rail.
7. **Play** stops immediately on the last chapter (the key toggles and untoggles). Carry on into
   the closing or disable it there.
8. **Eleven features** gives one act with one chapter (frame 28): an opener that lists one item.
   Fold a one-chapter act into its neighbour or skip its opener. The real catalog has groups of
   3, so check 4, 8, 5, 3, 3 for the same thinness and for the length of the eight.
9. The closing transit is 0.9 of a viewport with no copy and the ghost `24` hanging in it.
   Shorter, or give it words.

## 6. Dimensions 4 and 6: type, spacing, craft (7 and 5)

Type as measured at 1440x900: hero 79/76 px at -0.046em, act word 135/122, chapter headline
68/65, lede 21.6/30.7, body 19.4/29.2 on a 479 px measure (about 52 characters), kickers 13.3 px
mono at 0.11em, rail names 11.2 px. That is a coherent scale and the chapter frame (09) is well
set. Mobile type is good (frames 17, 18).

Defects, most serious first:

1. **Landing collisions at every desktop width I tried.**
   - 1920x1080 (frame 03): the headline breaks into four lines ("DVR / Extractions / From Request
     / to Report"). This is the most common desktop size and very likely the owner's.
   - 1280x720 (frame 02): callouts `04` and `05` are behind the "Join the beta" key, with
     fragments ("ER", "REP") showing between the key and a lock knob that touches the key.
   - 1440x900 (frame 01): `04 REPORT` and `05 HANDOVER` overlap each other directly under the
     keys. `01 Request` is behind the phone at every size (it is focusable there, see 4).
   - 1024x768 (frame 04): a ring and a knob sit on top of the lede ("check the DVR clock").
   - Reduced motion and no JavaScript at 1440 (frame 21): the lens still lies over the lede and
     under the second key.
   The stack needs a rule that keeps it out of the copy block's box from 900 to 2560 px, and the
   callouts need a layout (one side of the axis, none behind the phone or the keys), not five
   positions computed independently.
2. **The first two seconds** (frame 29, recorded after caveat 1, so ignore the black phone). The
   server render shows the copy with the lens still in one place; hydration removes the copy and
   moves the still; the copy then plays its entrance from nothing; then the canvas replaces the
   still about 40 to 55 px away and 8% larger (frame 12, measured on the lock knob, the motor
   box and the plug). Three discontinuities. Also, in this container the headline froze half
   revealed for over four seconds while the canvas drew its first frame. I cannot time that on a
   GPU, but the order is the problem: the hero entrance and the 3D start compete. Do not replay
   an entrance over copy that has already painted, start the 3D after the hero is at rest,
   register the still to the canvas per breakpoint, and start the opening beat from the canvas's
   first frame (as built it runs on a timer from hydration, so on a cold load it has finished
   before there is a canvas to show it).
3. **Phone legibility on mobile.** 168 px wide (frame 17). App text is about 5 px. Tap to
   enlarge was removed. The reduced-motion page gives each chapter a 232 px still that can be
   read (section 8): the fallback is more legible than the main experience.
4. **Focus order.**
   - On the landing, Tab goes header, then the five callouts in screen order right, right, middle,
     left, left (one of them behind the phone), then the two hero keys, then the cue. The primary
     action is tenth.
   - In the tour, Tab after the rail's Index key lands on the footer links and the browser
     scrolls the page 13 viewports to the end. The visitor's place is gone.
   Focus rings themselves are visible and consistent everywhere I looked.
5. **Resize moves the reader.** At chapter 6 (offset 4.22), resizing 1440x900 to 1100x700 put
   chapter 9 on screen. Re-seat the scroll on resize.
6. **The lens is cut off on the right in every chapter** (frame 09, about 140 px) and lens parts
   reach into the rail row (frame 10, the part under the phone).
7. **Header over content.** When the stage unpins at the end, the closing copy scrolls up under
   the transparent header and "extraction." runs through the logo (frame 14). On mobile the
   header key lands on the closing key.
8. **Mobile Index sheet** (frame 24): opened mid-tour it is scrolled to the current row and the
   Close key is 834 px above. There is no visible way out except choosing a row.
9. **Other widths.** 820x1180 gets the phone layout stretched, with a 235 px phone and most of
   the screen empty. 900x600 has the lens on the lede and rail names cut short.
10. The desktop Index sheet (frame 23) is clean and correct. Its lower half is empty; that is
    where the poster of the hovered row could live.

## 7. Dimension 7: performance and robustness (7)

- Console: nothing from the page on load or through the whole scroll at three sizes.
- 25 random stops, backward scrub, flick, notches, five deep links, drag, slider keys: all
  correct. Other routes return 200 with clean consoles.
- Draw calls 51, triangles 106,316, textures 10, programs 11 on every tour frame. Matches
  `CONCEPT.md`.
- Cold landing, first 14 s: **3.00 MB in 52 requests.** Model 628 KB, stand-in walkthrough
  613 KB, JavaScript 465 KB, fonts 284 KB in ten files (seven come from the root layout and are
  not used on this page), and **982 KB of screen posters, all fifteen, fetched by 0.75 s.** They
  are the rail's tick previews: `loading="lazy"` does nothing for images that sit inside the
  viewport at zero opacity. The brief says the active clip and the next one. Load a preview when
  its tick is first hovered or focused.
- Layout shift 0.0003, largest paint 412 ms locally. Good, but see section 6.2: the shifts that
  matter here are ones that metric does not count.
- Context loss: the canvas is rebuilt and draws again within 2.5 s. Good. Two blemishes: a
  console warning ("WEBGL_lose_context extension not supported") and the bezel comes back at a
  different rotation for the same scroll offset (frames 25 and 26).
- When a poster fails before hydration the phone shows the image's alt text on black. I only saw
  this because of caveat 1, but the handler that hides a broken image is attached too late to
  catch it.

## 8. Fallbacks and mobile

**No WebGL, desktop:** sound. One still per stage of assembly, dimmed under the copy in the tour
(frame 27), whole lens at the close. The exploded still under the act opener's list is busy but
legible.

**No WebGL, mobile:** the landing has no lens at all (frame 19). The still's box is 390 px wide
at x = -376. The tour has none either; only the closing shows one.

**Reduced motion, desktop:** a tidy document, 19.7 viewports long, sticky phone, hairlines between
stops. Short of "complete and good-looking" on four counts: the still lies over the lede (frame
21); only two of the seven stills are used (apart at the top, whole at the end), so the lens does
not go together act by act as round 0 asked and as `CONCEPT.md` claims; there is no way to play
the walkthrough, so the owner's landing video does not exist for these visitors; and there is no
progress or act index beyond the header's Index key.

**Reduced motion, mobile:** 32.3 viewports. The landing is headline, lede and keys over an empty
screen (frame 20): no phone, no walkthrough poster, no lens. Chapters are fine and legible.

**Mobile with motion:** the landing is now a designed frame (15). The tour holds (17). Open: the
empty top half through the handoff (16), the phone at 43% of the width with no enlarge, half the
ring off the right edge in every chapter, no jump list on act openers (18), no "of 24" anywhere,
a 120 px scrub track that cannot be dragged with a thumb to one of 24 positions (fine as a
display, so do not pretend it is a control: make the act numbers the tap targets).

## 9. Dimension 8: distinctiveness (7)

The diagonal of parts running into the phone, the whole-object beat, and a rail with acts are a
recognisable signature and nothing like a template. Two weaknesses. The tour state is "phone in
front of a ring", which a sibling could also arrive at. And the rail is still a progress bar with
a Play key: nothing on the page behaves like a recording except that key. The bullet camera will
change the first; think about the second (section 10, point 8).

## 10. The bullet camera: what this build says it has to do

I have not seen it. These come from what the lens taught.

1. **A one-second test, three times.** Show a stranger the landing frame, the whole-object beat
   and a chapter hold for one second each. If they do not say "security camera" each time, it
   fails. The landing is the hard one: sixteen loose parts read as machinery. The outer shell
   (sunshield, tube, bracket) may need to stay recognisably a camera while the insides come out
   of it.
2. **Mount it on the page.** The diagonal you already have, from the phone down to the lower
   left, is the pose of a camera fixed high on a wall looking down at the visitor. Let the
   bracket meet the right or top edge of the frame and the pigtail run off it. That answers where
   the parts behind the phone live, and it rhymes with the bullet camera in the header icon.
3. **Colour of the housing.** The archetype is a white or light grey powder-coated body with a
   black face. A chalk body on `#09090b` has a silhouette at every size, including 390 px, and
   stays inside the palette. Black on black needs rim light and has no body between the highlights
   (frame 13). Try both and show me.
4. **The docked view is your best asset now.** A bullet camera from the front is a dark window, a
   ring of LEDs and a lens under a sunshield: the most CCTV image there is. That is the dial
   round the phone. The outer ring must clear the phone and sit inside the frame and above the
   rail. LEDs unlit and still (no step meter, as you were told). Nothing pokes out sideways by
   accident.
5. **Sixteen parts will not fit the way nine do.** Nine already run 900 px and under the keys.
   Group them: on the landing the camera comes apart into six or seven sub-assemblies, and only
   the act in play separates further.
6. **Each chapter's part must be seen to seat** (section 5, point 2).
7. **Budgets.** Nine parts cost 97k triangles and 1.09 MB (628 KB on the wire). Sixteen with a
   housing must stay under 150k and about 1.5 MB. State the numbers.
8. **Playback.** A camera on a wall with a rail of acts beneath it is close to a recorder's
   screen: a channel, a timeline, a position. Without clock times and without a step meter there
   is still room to make the rail read as that recording, for example by marking on the track
   which chapters have a clip and which have a still. Decoration I will reject; information I
   will not.

## 11. Demands for round 2, in priority order

1. **Stop the landing colliding with itself.** Headline on three lines at 1920x1080 (frame 03).
   Stack clear of the copy block from 900 to 2560 px, in motion, reduced motion and no-script
   (frames 04, 21). All five callouts visible, none overlapping, none behind the phone or a key
   (frames 01, 02). Hero keys before callouts in the Tab order.
2. **Make the tour answer the scroll and show the part.** Frame 11 must not be possible: within
   one chapter something on the left moves with the scroll, and across one chapter a part is seen
   to seat. Visible counter or none. Tick targets a slot wide. Tab after the rail must not throw
   the page to the footer.
3. **Finish the handoff where it is strongest.** At the frame the opener copy arrives (frame 08)
   the dial is whole round the phone, nothing stray, and contact is felt. The pane (frame 07)
   becomes a framed carrier that visibly belongs to the camera, or is replaced by something that
   does.
4. **Mobile and the fallbacks.** Use the top half in the handoff (frame 16). A phone the visitor
   can read: at least 56% of the width in the tour, or tap to enlarge (frame 17). A lens still on
   the mobile landing without WebGL (frame 19). Reduced motion gets the phone and a still on the
   mobile landing (frame 20), a still per act, and a play control for the walkthrough. A Close
   key that stays on screen in the mobile Index (frame 24).
5. **The first two seconds.** No entrance replay over painted copy, still registered to the
   canvas within 4 px at each breakpoint (frame 12), opening beat started by the canvas's first
   frame or cut, 3D start after the hero is at rest (frame 29). Tick previews fetched on demand:
   the landing should transfer about 1 MB less.

## 12. What I will repeat in round 2

Everything in section 1, plus: the one-second test on the three frames in section 10; 1920x1080
and 1024x768 added to the standing sizes; a pixel comparison of still against canvas at each
breakpoint; the same two-offset comparison inside a chapter; Tab from the hero and from the rail;
random stops at all three sizes; transferred bytes on a cold landing.
