# The Varifocal · checker round 5

Build under review: `concept/glass` @ `12a1ecb`, as served at `http://localhost:3300/` (23 features,
31 stops; 18 features with real clips, 5 with the designed empty screen).

All frames are in `/tmp/claude-0/s/085726361098/scratchpad/checker/r5/`. Paths below are relative
to that folder.

## 1. Verdict

**REVISE.** Five dimensions reach 9. Three do not, and two blockers are open (section 3).

| 1 Reads as a dome camera, looks real | 2 Handoff | 3 Tour choreography | 4 Type and spacing | 5 Flow at 23 | 6 Craft | 7 Performance and robustness | 8 Distinctiveness |
|---|---|---|---|---|---|---|---|
| 9 | 9 | 8 | 9 | 9 | 7 | 9 | 8 |

The round-4 blocker is closed: the close no longer sits on its copy, and it is a strong frame now
(`d1440/s-30-try-dvren.png`, `m390/s-30-try-dvren.png`). The real footage changes the tour more
than any design fix did. What is left is almost entirely one kind of defect, and it is the third
round in a row it has appeared: something is resized or added, and a frame I did not ask about
then collides. Section 3 lists this round's. Section 9 asks for the check that would stop it.

## 2. What I looked at

- 1440x900: landing at 0.7 s and 10 s, 21 handoff positions, all 31 stops, 5 reverse positions,
  page end (`d1440/`). 8 s after each scroll, then polled until copy had resolved.
- 1280x720, 1920x1080, 1024x768 (`d1280/`, `d1920/`, `t1024/`).
- 390x844 at DPR 2 with touch: landing, 10 handoff positions, 11 stops, the middle of the close
  move, page end (`m390/`). 375x667 (`m375/`). 820x1180 (`t820/`).
- No WebGL at 1440 (`nowebgl-1440/`). Reduced motion at 1440 and 390 (`rm-1440/`, `rm-390/`).
  Models delayed 20 s with an immediate scroll (`late-3d-h45.png`).
- Served stills against the repository's (identical).
- Render counts at rest, hit boxes, keys, history, tab order, enlarge, real wheel stops, masthead
  link states during a move (`interact/`, probe output in this report).
- DPR-2 page frames of the cover, the signature frame and the close; thumbnails beside the
  photos (`thumbs-threequarter.png`, `pair-macro.png`).

Not tested: `/prototype?features=30`, landscape phone, narration.

## 3. Open blockers

**B1. Portrait openers print their feature list on top of the ring's engraving.**
The list I asked for was added as a wrapped row, and it lands on the ring.
- 390x844: `m390/s-16-group-report-export.png` ("13 Case notes 14 Reports 15 Media document /
  16 Encrypted export 17 Case map file" over "09 DVR & CAMERAS", "10 MEDIA CAPTURE"), and the
  same on `s-06`, `s-11`, `s-22`. Measured on `s-06` and `s-16`: the list occupies y 639 to 703;
  the ring's rows start at y 685.
- 375x667: `m375/s-06-group-on-scene.png`, `m375/s-11-group-on-scene-continued.png`.
Round 2's blocker was this same collision with a different list. Four of six openers at both
phone sizes.

**B2. The enlarged dome touches things at rest in three places.**
- Reduced motion, 1440x900, first screen: the housing meets the headline's full stop and covers
  the end of the lede's first line ("…the DVR clock and▯"). `rm-1440/00-landing.png`, enlarged in
  `rm-1440-collision-crop.png`.
- The close at 1440x900: the housing covers the phone's lower-left corner and the caption is
  printed across the housing's edge, grey on white ("FULL W" all but gone).
  `close-caption-crop.png`. Same in the no-WebGL still (`nowebgl-1440/s-30-try-dvren.png`). At
  1280x720 the caption's first letters sit on the housing (`d1280/s-30-try-dvren.png`). At
  1920x1080 it is clear (`close-1920-crop.png`).
- Landing at 1024x768: the dome's edge touches the phone's left side and sits about 15 px from
  the "Join the beta" key. `t1024/00-landing.png`.

## 4. Round-4 list, item by item

| Round-4 item | Status | Evidence |
|---|---|---|
| Blocker: close on its own copy | **Closed.** Copy, rule and keys are clear at 1440, 1280, 1024, with and without WebGL | `d1440/s-30-*.png`, `nowebgl-1440/s-30-*.png` |
| Whole dome on portrait close | Done. Phone steps away, bubble centred | `m390/s-30-try-dvren.png`, `m375/s-30-*.png` |
| Clean face still | Done. Served stills equal the repository's, no text in them | hashes; `nowebgl-1440/s-30-*.png` |
| Close as the signature frame, picture readable in the eye | Partly. Picture is level and in the glass. It does not read | `close-lens-crop.png` |
| Masthead reads over the housing | Solved by removal: links fade for the move. See 7.4 | `d1440/h-020.png` to `h-085.png` |
| Something in the black positions | One black position left, and the phone now starts to come up at 75% | `d1440/h-070.png`, `h-075.png` |
| Cover: dome at scale | Done: 470 px slot, was 380 | `d1440/00-landing.png` |
| Cover: one voice | Done: "CCTV recovery," lead-in; lowercase statement on cover and close | `d1440/00-landing.png` |
| Cover: plug away from the key | Done: pigtail not rendered | |
| Cover: bubble rim | Done | `dome-landing-2x.png` |
| Cover: shed shared furniture | **Withdrawn by me.** See section 6 | |
| Tour: ring with presence | Done: larger ring, module visible beside it | `d1440/s-07-notes.png` |
| Tour: block beside the ring resolved | Reads as the module's barrel and yoke now | `d1440/s-11-*.png` |
| Tour: list on portrait openers | Added, and it collides (B1) | `m390/s-16-*.png` |
| Tour: half-way opener names the work | Title yes ("On scene, part two."). Lede no (7.5) | `d1440/s-11-*.png` |
| Tour: first feature not an empty screen | Done: real footage | `d1440/s-02-dashboard.png` |
| 375 tour header | Done | `m375/s-07-notes.png` |
| Tab order | Done: header, keys, scroll cue, then phone | probe |
| Dust at macro | Done | `d1440/h-055.png` |

## 5. Dimension 1: the dome (9)

Compared again with the photos. Beside 15, 17, 10, 07 and 14 at thumbnail size
(`thumbs-threequarter.png`) the cover's dome is one of the set, and the brighter rim has put the
glass back. In macro beside 19 (`pair-macro.png`, `d1440/h-055.png`) there is now dust on the
bubble and a window-shaped highlight. 56 draw calls, 146,834 triangles. Nothing to ask.

## 6. Dimensions 2, 4 and 5 (9, 9, 9)

**Handoff (9).** All 21 positions are composed, forward and back. The picture arrives in the eye
at 45%, is readable at 55 to 60% ("Harbour Pharmacy", "Meridian Self Storage", upright), the
frame darkens through the iris, and the phone is already rising out of the dark at 75% and sharp
on a real clip by 90%. Without the canvas the phone stays on stage throughout. The masthead
question is scored under craft (7.4).

**Type and spacing (9).** The cover and the close now speak with one voice and the tour's system
has held since round 2. I am withdrawing a demand I have carried for three rounds: that the cover
shed the kicker, lede, keys and scroll cue it shares with the Calibrator. Fixed point 7 requires
that someone who liked the Calibrator recognises this on first sight, and names those elements.
The statement, the lead-in, the rule and the masthead are different; the rest is supposed to
stay. One line of copy is wrong and is listed in 7.5.

**Flow (9).** 17.8 viewports, first feature at 1.5, eighteen real clips, a breath half way
through the long group, a beta action in the masthead at every stop.

## 7. Dimensions 3, 6 and 8 (8, 7, 8)

**Tour (8).** On desktop this is where it should be: the ring is a real object beside its module,
each step turns it, racks the screen and resolves the copy, and the clips are the app
(`d1440/s-07-notes.png`, `d1440/s-09-time-calibration.png`). It is held at 8 by the opener on
phones (B1): the opener is the tour's larger moment and at 390 and 375 it is unreadable in its
lower third.

**Distinctiveness (8).** The close is now a frame of this page's own: the bubble rising from the
bottom edge with the lens looking up. The bar I set in round 3 was that the signature frame, the
camera's eye holding the phone's picture, be on the cover or the close and not only in transit.
It is there in geometry and not to the eye: the glass is about 90 px across and what shows in it
is coating streaks with a faint screen behind (`close-lens-crop.png`). On the way in the same
picture reads at a glance (`d1440/h-055.png`). At rest on the close it has to read the same way:
quieten the streaks over the picture, lift its brightness, or come in closer. That is the
remaining point.

**Craft (7).** Closed: close copy, face still, tab order, 375 header. Open:
1. B1, portrait opener lists on the ring.
2. B2, the three dome contacts.
3. The module's upper edge now rises to about the last line of a four-line body at 1440
   (`d1440/s-07-notes.png`, around x 290 to 480, y 545). It looks clear today, narrowly. Watch
   it with longer copy.
4. **Masthead during a move.** "Live demo" and "Join the beta" fade to opacity 0 for the whole
   handoff and the whole close move, so the one action is absent for about one and a half
   viewports of scroll. They also stay in the tab order while invisible (opacity 0, `tabindex` 0,
   not inert),
   so a keyboard user lands on nothing. The orange link read perfectly well on the white housing
   in round 4 (`../r4/nav-over-housing-2x.png`). Keep it, fade only the white links, and take
   faded links out of the tab order.
5. **Half-way opener lede.** "Next: dvr & cameras, media capture, media library and autosave."
   lowercases DVR and repeats, word for word, the four-row list directly beneath it
   (`d1440/s-11-group-on-scene-continued.png`). One line about what this half of the visit is
   (the recorder and the media) would earn the space.

## 8. Dimension 7: performance and robustness (9)

| Fact | Value |
|---|---|
| Transferred after the full scroll, 1440x900 | 5,739 KB in 86 requests, of which walkthrough.mp4 3,346 KB |
| Models | lens.glb 258 KB, dome.glb 199 KB |
| Stills | 39 KB and 37 KB |
| Landing view | 56 draw calls, 146,834 triangles |
| Canvas clears in 6 s at rest: landing / tour / close | 0 / 0 / 0 |
| LCP | still, 276 ms local |
| Layout shift | none recorded |
| Console through load and scroll, 1440, 1280, 390, 375 | clean |
| No WebGL / model late | page whole, phone on stage throughout |
| History after three key steps | unchanged |

## 9. Demands for round 6, in order

1. **Portrait openers: no list on the ring.** At 390x844 and 375x667, all six openers.
   (`m390/s-16-group-report-export.png`, `m390/s-06-group-on-scene.png`,
   `m375/s-11-group-on-scene-continued.png`)
2. **No contact between the dome and anything at rest, in any mode.** Reduced-motion cover, the
   close's phone corner and caption at 1440 and 1280, the 1024 landing.
   (`rm-1440-collision-crop.png`, `close-caption-crop.png`, `d1280/s-30-try-dvren.png`,
   `t1024/00-landing.png`)
3. **Before sending round 6, capture the rest-frame matrix yourself and look at it:** cover,
   one opener, one long-copy feature, the half-way opener and the close, at 1440x900, 1280x720,
   1024x768, 390x844 and 375x667, in live, no-WebGL and reduced-motion modes. Nearly every new
   defect in rounds 3, 4 and 5 was in a cell of that matrix that the fix did not look at.
4. **The picture in the eye reads at rest on the close**, desktop and portrait.
   (`close-lens-crop.png`, `m390/s-30-try-dvren.png`)
5. **Masthead and copy.** Keep the beta link through the moves and take faded links out of the
   tab order; rewrite the half-way lede. (`d1440/h-035.png`,
   `d1440/s-11-group-on-scene-continued.png`)

With 1 and 2 closed and nothing new in the matrix, craft and the tour move. With 4, so does
distinctiveness. Nothing else is being held back.

## 10. Housekeeping

`/m390.log` (690 bytes, written by my mistake in round 1) is still at the filesystem root. I
cannot remove it.
