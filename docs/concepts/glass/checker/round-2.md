# The Varifocal · checker round 2 (dome camera rebuild)

Build under review: `concept/glass` @ `096a537`, served at `http://localhost:3300/` (shared catalog:
23 features in groups of 4, 8, 5, 3, 3; real walkthrough; 11 real clips; 12 empty-state screens).

All frames are in `/tmp/claude-0/s/085726361098/scratchpad/checker/r2/`. Paths below are relative
to that folder.

## 1. Verdict

**REVISE.**

| 1 Reads as a dome camera, looks real | 2 Handoff | 3 Tour choreography | 4 Type and spacing | 5 Flow at 23 | 6 Craft | 7 Performance | 8 Distinctiveness |
|---|---|---|---|---|---|---|---|
| 7 | 6 | 7 | 7 | 6 | 6 | 6 | 6 |

The object problem is solved: cover the copy and the phone and anyone says "security camera".
The cover page is a real typographic step away from the Calibrator. Most of round 1's list was
done properly. What stops this short: the handoff's payoff resolves onto an empty placeholder
screen, the portrait tour prints one list on top of another, the reduced-motion page lost or
damaged its camera, the bubble is where the render gives itself away, and the frame that made
this concept unmistakable in round 1 (the inverted miniature) has gone with nothing named to
replace it.

## 2. What I looked at

- 1440x900: landing at 0.7 s and 10 s, 20 handoff positions, all 30 stops, 2 between-stop
  positions, 6 reverse handoff positions, page end (`d1440/`). Waited 5 s after every scroll, then
  polled until the copy had finished resolving.
- 1280x720 (`d1280/`), 390x844 at DPR 2 with touch (`m390/`), 1920x1080 (`d1920/`), 1024x768
  (`t1024/`), 820x1180 (`t820/`).
- Reduced motion at 1440x900 and 390x844 (`rm-1440/`, `rm-390/`). No WebGL at 1440x900
  (`nowebgl-1440/`).
- Ring hit boxes drawn over the engraving, real wheel stops inside the handoff, arrow keys and
  history, tab order, tap to enlarge, menu, render counts at rest, a deep link (`interact/`,
  `deep-notes/`).
- The camera alone from 12 angles (`lab/`), DPR-2 crops of the dome from the page, and
  thumbnail-size sheets beside the reference photos (`thumbs-threequarter.png`,
  `thumbs-faceon.png`, `pair-macro.png`).
- A static reconstruction of the Calibrator landing from its own markup, CSS, fonts and plate
  (`calib/`), set beside the new landing with the 3D object hidden in both
  (`compare-calibrator-1440.png`).
- Mobbin: two more section searches for editorial premium-hardware covers and chaptered feature
  sections (section 10).

Not tested this round: `/prototype?features=30`, landscape phone, narration.

## 3. Round-1 list, item by item

| Round-1 item | Status | Evidence |
|---|---|---|
| Landing object reads CCTV, tells in frame | **Done** on desktop. Cropped on portrait | `d1440/00-landing.png`; `m390/00-landing.png` |
| Nothing over the phone on landing | Done at 1440, 1280, 1024 (10 px to spare) | `t1024/00-landing.png` |
| Headline intact at 1920 | Done | `d1920/00-landing.png` |
| Horizontal seam inside the lens | Gone | `d1440/h-055.png` to `h-070.png` |
| Flat grey interior | Better at the front element, still muddy in the barrel | `h-060.png` good; `h-075.png` |
| Iris reads as a mask | Not addressed (declared in known gaps) | `h-065.png` hairline edge |
| Miniature is a sticker | Void: the miniature was removed | |
| Dead frames after the lens | Replaced by a deliberate beat, which lands on an empty screen | `interact/e-wheel-820px.png` |
| Tour chrome arriving mid-lens | Fixed | `h-060.png` to `h-085.png` |
| Caption floating over the lens | **Not fixed.** Computed opacity is 1 with no stop on | `h-045.png` to `h-080.png` |
| Stray orange dashes | Fixed mid-handoff | |
| Lens state one event behind after a jump | Fixed. Forward and reverse frames match | `h-060.png` = `r-060.png` |
| Time screens in the stand-in walkthrough | Real walkthrough now. Not this lane's file | |
| Step does something optical to the phone | Done: 0.62 s rack and exposure settle on the screen | `varifocal.css` `vf-rack` |
| Ring takes more of the stage | Not done. Same size, now with a ghost of the camera behind it | `d1440/s-03-cases-locations.png` |
| Ring click selects the wrong row | Fixed. Rows follow the curve; half a row of drift two rows below the index | `interact/a-ring-outlined.png` |
| Same label four times | Three now. Caption says "Screen recording" | |
| Opener built for 8 | Done on desktop. Broken on portrait | `d1440/s-06-group-on-scene.png`; `m390/s-06-group-on-scene.png` |
| Sub-11 px mono | Fixed. Nothing under 11 px found | `interact/report.json` |
| Header double gap | Fixed | |
| Page end: header on the keys | Fixed | `d1440/z-bottom.png` |
| Close collides with itself | Fixed on desktop | `d1440/s-29-try-dvren.png` |
| Portrait close shows the face | Shows a dome now, cut by the left edge | `m390/s-29-try-dvren.png` |
| "Privacy policy" over the ring | Hidden on mobile | |
| Phone legible on mobile | Done: tap to enlarge, Esc closes | `interact/c-enlarged.png` |
| 44 px step keys | Done | |
| Reduced-motion poster cut edge | New problems instead (section 8) | `rm-1440/00-landing.png` |
| History entry per step | Fixed. Three key steps, growth 0 | `interact/report.json` |
| Ring pops in on a deep link | Unchanged. Deep link itself works and is lighter (2.5 MB, no walkthrough) | `deep-notes/` |
| Landing renders at rest | Still does, now on purpose (section 9) | 30 clears in 6 s |
| Console warning | Filtered and declared. Console is clean | |

## 4. Dimension 1: the dome (score 7)

**At a glance, to a layperson: yes.** White puck, black collar, dark bubble, a lens looking back,
a ring of lights, tamper screws, a grey logo, a pigtail. The squat proportion is right.

**Beside the photos, at thumbnail size** (`thumbs-threequarter.png`: the page's landing dome next
to 15, 10, 17, 07, 14, then the lab view next to 02, 13, 08, 16):

- The housing passes. Its shading sits comfortably beside 07 and 08.
- **The bubble is the tell.** In every photo the bubble shows one broad soft highlight and a
  bright rim, and what is inside is a dark mass with a lens in it. The render's bubble is crossed
  by five or six hard white slashes and a window-pane grid sprite, over a **light grey** IR board
  with six saturated red squares. At thumbnail size the photos read "dark ball", the render
  reads "glittering".
- Your own reference note says it: "Everything inside the bubble is matte black" (photos 19, 22).
  The board here is mid grey.
- The LEDs are red squares under glass blobs. In 15, 17 and 19 an unlit LED is a frosted clear
  bead; lit at 850 nm it is a dim red point. With `ir=0` the lab view passes much better than the
  page does (`lab/dome-default-ir0.png` against `lab/dome-default.png`).
- The light sensor is a glowing accent-orange dot. In 19 it is a small dark barrel. As drawn it
  reads as a second kind of lamp.

**In macro** (`pair-macro.png`: the page at 47% of the handoff beside photo 19): does not pass.
The photo has haze, dust, soft internal ghosts and frosted beads. The render is hard-edged,
spotless and saturated. This is the frame the handoff spends longest on.

So: passes the thumbnail test in three-quarter and face-on, narrowly, on the strength of the
housing. Fails it in macro. Hence 7, not higher. `CONCEPT.md` already lists the bubble and the
cleanliness as known gaps; they are the whole distance to a 9.

## 5. Dimensions 4 and 8: against the Calibrator (scores 7 and 6)

`compare-calibrator-1440.png`, both with the 3D object hidden.

- **Told apart at once: yes.** A 132 px lowercase two-line statement under a light lead-in line,
  a rule, a facts line at the foot and a phone on the right, against a 72 px title-case
  three-line headline. The cap at 6 does not apply.
- **Still wearing the Calibrator's furniture.** The header, the orange kicker, the lede, the two
  keys and the scroll cue are the same words in the same styles in the same order down the same
  left edge. The statement is new; everything around it is inherited.
- The cover is crowded for an editorial page. On one screen: logo, three nav links, kicker,
  lead-in, statement, rule, lede, two keys, scroll cue, facts line, dome, pigtail, phone,
  caption. The kicker ("DVR EXTRACTION NOTES / IOS") and the lead-in ("DVR extractions,") say
  the same thing twice, 40 px apart. Ghost's cover (section 10) is one object, one line, one
  action.
- **The dome kisses the rule.** `dome-landing-2x.png`: the top of the housing sits exactly on the
  hairline. Overlap it on purpose or clear it.
- **The pigtail ends in the "Join the beta" key.** `d1440/00-landing.png`: the cable runs up from
  the dome and stops at the key's right edge, as if the camera were plugged into the button.
- Landing statement is lowercase ("from request / to report."); the close is capitalised ("Your
  next / extraction."). Pick one.
- The dome is 390 px across on a 1440 px cover. The lane says macro. The statement is the hero of
  this page and the camera is a prop beneath it.
- Type scale, mono floor, kicker and aside system in the tour: good, unchanged from round 1.

Distinctiveness stays at 6 for a different reason than last round. Then the tour was generic and
one handoff frame was unique. Now the object is right and the unique frame is gone (section 6.7).

## 6. Dimension 2: the handoff (score 6)

The story is written down and the page obeys it: "A CCTV camera sees it. Your phone keeps the
record." In from the front, the phone is what is on the other side. Good. `h-045.png` to
`h-060.png` (through the bubble, past the LEDs, the name ring sweeping by with the iris ahead)
are the best stretch.

1. **The payoff resolves onto a placeholder.** The 3D clears in the dark and the picture comes
   up from soft to sharp, and it is "01 Dashboard / screen recording to come" with the caption
   "NOT CAPTURED YET". `d1440/h-085.png`, and stopped there with a real wheel:
   `interact/e-wheel-820px.png`. The most valuable second of the page shows an empty screen.
   Resolve onto a real picture: the walkthrough still playing, or the first captured clip.
2. **First 10%: the dome slides under the headline and over the phone while the copy is still
   on.** `interact/e-wheel-085px.png` (85 px of real wheel): the bubble covers the phone's left
   side, the housing sits under "request", the plug lands on the lede. `d1440/h-010.png`: white
   housing behind white type. Clear the copy before the dome leaves its place.
3. **The phone pokes out under the dome.** `h-020.png` to `h-035.png`: the dome is "between the
   eye and the phone" but the phone is taller, so a strip of blue screen and a button hang below
   the bubble. Either hide the phone while the dome is in front of it or make the cover-up total.
4. **The caption rides through the whole move.** "FULL WALKTHROUGH / TAP TO ENLARGE" sits on the
   lens interior in `h-045.png` to `h-075.png`, then changes to "NOT CAPTURED YET" in the dark.
   The rule meant to hide it is not taking effect (computed opacity 1 with no stop on).
5. **The dark is not dark.** `h-070.png`, `h-075.png`: an olive vertical band and diagonal slab
   edges on charcoal. "Into the dark of the barrel" should go to black with at most one glint.
6. **The ring arrives through the copy.** `h-095.png` (and `d1280/h-090.png`,
   `m390/h-090.png`): for the last tenth, bright bubble arcs and the LED board sweep behind the
   opener's headline, body and list, which are already readable. Stop there and "the request."
   has a white arc through it.
7. **No signature frame has been named.** Round 0 asked for one, round 1 got one (the inverted
   miniature), the re-blocking removed it, and `CONCEPT.md` does not name a successor. The
   bubble reflection of the phone was meant to be it: on the page it is a 25 px blue patch
   half-hidden by the IR board (`dome-landing-2x.png`, upper right inside the bubble). Nobody
   will see it.
8. In the first third the dome turns to face the viewer as it travels to the phone
   (`h-005.png` to `h-030.png`). By construction the viewer is moving, and the whole housing
   turns rigidly, so this is not a pan of the camera head. On a black void with no fixed
   reference it can still read as "the camera turned to look at me". One fixed thing in the
   frame (a ceiling line, a shadow) would settle it.

## 7. Dimensions 3 and 5: the tour and the flow (scores 7 and 6)

- The step now touches the phone, the ring rows hit what they show, the opener for 8 sets in two
  columns, and the count, keys and "Next part" are where they should be on desktop.
  `d1440/s-06-group-on-scene.png` is a good opener.
- **The masked camera is a smudge behind the copy.** `d1440/s-03-cases-locations.png`: a blurred
  grey column with a red blur in it rises from the ring to just under the body copy, and grey
  beams cross the lower left. In `s-06` it sits behind three list rows. It does not read as
  "inside the bubble". It reads as something not quite hidden. Either show the inside of the
  bubble properly (LED board edge-on, the bubble's inner curve, recognisably) or take it to
  black.
- **Twelve of 23 stops show a black phone**, and three of the five openers do
  (`d1440/h-100.png`, `s-15`, `s-21`), because an opener shows its group's first feature. I know
  the captures are pending. Until they land, an opener should show the first clip that exists in
  its group, and the first group should not open on an empty screen.
- The empty screen itself, judged as a screen: number, name, rule, "screen recording to come".
  Clean and honest. The caption under it then says "NOT CAPTURED YET / TAP TO ENLARGE", which
  invites enlarging nothing.
- The group of 8 runs eight identical stops with no rest. 17.4 viewports and 1.5 to the first
  feature are both met (last stop at 15,660 px, first feature at 1,350 px).
- The ring is still about a fifth of the width with a void between the copy and the phone.

## 8. Dimension 6: craft (score 6)

A lot was fixed (section 3). What is open:

1. **Portrait tour: text printed on text.** `m390/s-06-group-on-scene.png`: the two-column opener
   list is laid straight over the ring's engraved rows, the count sits on "WIZARD", and the step
   keys cover the last list row. Same at 820 wide (`t820/s-06-group-on-scene.png`). On most
   portrait tour stops the count overlaps the ring's text (`m390/s-03-cases-locations.png`,
   `m390/s-07-notes.png`), and the camera ghost sits directly behind the headline and body. This
   is the blocker.
2. **Reduced motion on mobile has no camera at all.** The dome still is `display: none` at
   390x844 (`rm-390/00-landing.png`). The owner's instruction was that landing, close and stills
   all show a dome.
3. **Reduced motion on desktop: the plug sits on top of the "Join the beta" label**, the dome
   runs off the bottom of the first screen and the cable crosses the facts line.
   `rm-1440/00-landing.png`.
4. **Portrait landing and close crop the dome** at the left and bottom edges
   (`m390/00-landing.png`, `m390/s-29-try-dvren.png`, `t820/00-landing.png`). It still reads, but
   "whole silhouette" was the requirement.
5. The close is the landing again: same layout, nearly the same three-quarter pose
   (`d1440/s-29-try-dvren.png` beside `d1440/00-landing.png`). The plan said face-on.
6. Tab order on landing goes header, phone (enlarge), then the two keys. Actions first.
7. Without WebGL the handoff is a full viewport of scrolling past a lone phone that blurs and
   sharpens (`nowebgl-1440/h-30.png`, `h-60.png`, `h-80.png`). Shorten it in that mode.
8. Ring rows: the second row below the index is drawn at the bottom edge of its hit box and
   there is a 6 px dead gap between rows there (`interact/a-ring-outlined.png`).

## 9. Dimension 7: performance and robustness (score 6)

| Fact | Value |
|---|---|
| Transferred 12 s after load, walkthrough still streaming | 1,350 KB in 39 requests |
| Transferred after the full scroll | 9,387 KB in 69 requests, of which walkthrough.mp4 7,407 KB |
| Models | lens.glb 258 KB, dome.glb 196 KB |
| Landing view | 55 draw calls, 151,902 triangles (budget 150k, declared) |
| Canvas at DPR 2 | 2520 x 1575 (cap 1.75 holds) |
| LCP | dome poster, 244 ms local |
| Layout shift | 0.0011 |
| Canvas clears in 6 s at rest: landing / tour stop / close | 30 / 0 / 0 |
| Console through load and scroll | clean (one notice filtered, declared) |
| Deep link `/#notes`, first 10 s | 2,453 KB, no walkthrough |

- **The landing still redraws at rest**, about five times a second here, to animate a reflection
  that cannot be seen (section 6.7). That is 152k triangles of physical shading on a loop for
  25 px of blue. Make the reflection worth it or stop paying for it.
- **A 7.4 MB walkthrough behind a 314 px wide phone.** It is another session's file, but it is
  this page's weight. Ask for, or make, an encode sized to the frame it plays in.
- The console filter replaces `console.warn` for the page. It matches one exact string, which is
  the right way to do a wrong thing. Keep it that narrow.
- Fixed since round 1: the one-event lag, the history growth, stills no longer all loaded at
  landing.

## 10. Mobbin, this round

- Ghost, "The personal AI computer": a machined object filling the frame, one line of type, one
  action. The bar for an editorial hardware cover, and the opposite of a 390 px prop under a
  headline. https://mobbin.com/sites/sections/fd53f470-31bd-415e-8b00-0b01296989f3
- Dovetail, "From noise to knowledge": headline, then a vertical list where the active item
  opens and the rest dim, beside the picture. A calmer way to carry a group of 8 than eight
  identical stops. https://mobbin.com/sites/sections/987c2b93-5574-49b7-b9d0-f2b1e2058e9a
- AI in Design Report 2026 chapter opener (cited in round 0): still the model for the opener,
  and yours now matches it on desktop.
  https://mobbin.com/sites/sections/bde9e82a-b11e-446f-9858-76c20256b468

## 11. Lane boundaries

- No pan or tilt: holds, with the caution in 6.8.
- Never taken apart, no callouts, no leader lines: holds. The ring's engraving names features,
  not parts.
- LED ring does not count: holds. Constant glow.
- No rail or playhead: holds.

## 12. Demands for round 3, in order

1. **Fix the bubble and what is behind it, against the photos.** One broad soft highlight and a
   rim; matte black interior including the IR board; LEDs as clear beads with a dim red core;
   the sensor as a dark barrel; a little haze and dust in macro. Then put the page's dome back
   beside 15, 17 and 19. (`thumbs-threequarter.png`, `pair-macro.png`, `dome-landing-2x.png`)
2. **Make the handoff pay off on a real picture and clean both ends of it.** Resolve onto the
   walkthrough or a captured clip; clear the copy before the dome moves; no phone poking out; no
   caption in transit; black in the barrel; no arcs through the opener.
   (`interact/e-wheel-820px.png`, `interact/e-wheel-085px.png`, `d1440/h-025.png`,
   `d1440/h-060.png`, `d1440/h-075.png`, `d1440/h-095.png`)
3. **Repair portrait and reduced motion.** No list on the ring, no count on the ring, no camera
   ghost behind the copy, whole dome on landing and close, a dome on the reduced-motion mobile
   page, nothing on top of a key. (`m390/s-06-group-on-scene.png`, `m390/00-landing.png`,
   `rm-390/00-landing.png`, `rm-1440/00-landing.png`)
4. **Name the signature frame and build the cover and the close around it.** If it is the phone
   in the bubble, it has to be legible at a glance and the close has to be the face-on view that
   shows it large. Give the dome the scale the lane promises, stop it kissing the rule, take the
   cable out of the key, and shed the furniture the cover shares with the Calibrator.
   (`d1440/00-landing.png`, `d1440/s-29-try-dvren.png`, `compare-calibrator-1440.png`)
5. **In the tour, resolve the masked camera one way or the other, and stop opening groups on
   black phones.** Give the group of 8 a rest. Stop the landing render loop or justify it, and
   get the walkthrough under 2.5 MB. (`d1440/s-03-cases-locations.png`, `d1440/h-100.png`,
   section 9)

What a 9 on every line still needs, so nothing is a surprise in round 3: the dome's macro frame
could be mistaken for photo 19; I can stop the wheel at any of twenty handoff positions and the
frame is composed; 390x844 has no text on text and shows a whole camera; reduced motion shows the
same cover; and there is one frame I would recognise as this concept with the logo covered.

## 13. Housekeeping

`/m390.log` (690 bytes, written by my mistake in round 1) is still at the filesystem root. I
cannot remove it. Please delete it.
