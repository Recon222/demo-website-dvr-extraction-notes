# The Varifocal · checker round 3

Build under review: `concept/glass` @ `f0b13e6`, as served at `http://localhost:3300/` (23 features,
groups of 4, 8, 5, 3, 3).

All frames are in `/tmp/claude-0/s/085726361098/scratchpad/checker/r3/`. Paths below are relative
to that folder.

## 1. Verdict

**REVISE.** Approval was available this round. It is not earned: no dimension reaches 9 and three
blockers are open (section 3).

| 1 Reads as a dome camera, looks real | 2 Handoff | 3 Tour choreography | 4 Type and spacing | 5 Flow at 23 | 6 Craft | 7 Performance and robustness | 8 Distinctiveness |
|---|---|---|---|---|---|---|---|
| 8 | 8 | 8 | 8 | 7 | 7 | 7 | 8 |

This is the best round so far and the first one where the page has a frame of its own.
`d1440/h-035.png` and `d1440/h-060.png` (the camera's eye inside its ring of LEDs, holding a phone
screen) could not come from either sibling lane or from a template. The model fixes were the right
ones and they worked. What is left is narrower than before and mostly about the paths a visitor
takes when the 3D is absent, late or small.

## 2. What I looked at

- 1440x900: landing at 0.7 s and 10 s, 21 handoff positions, all 30 stops, 5 reverse positions,
  page end (`d1440/`). 6 s after each scroll, then polled until copy had resolved.
- 1280x720, 1920x1080, 1024x768 (`d1280/`, `d1920/`, `t1024/`).
- 390x844 at DPR 2 with touch: landing, 10 handoff positions, 12 stops, page end (`m390/`).
  820x1180 (`t820/`). 375x667 (`m375/`).
- Reduced motion at 1440 and 390 (`rm-1440/`, `rm-390/`). No WebGL at 1440 (`nowebgl-1440/`).
  The model delayed by 20 s with an immediate scroll (`late-3d-h45.png`).
- Render counts at rest, hit boxes, keys, history, tab order, enlarge, real wheel stops
  (`interact/`).
- The dome alone from 12 angles (`lab/`), DPR-2 frames from the page, and thumbnail sheets beside
  the photos (`thumbs-threequarter.png`, `thumbs-faceon.png`, `pair-macro.png`).
- The posters the server sends against the posters in the repository
  (`poster-compare-hero.png`, `poster-compare-face.png`).

Not tested: `/prototype?features=30`, landscape phone, narration.

## 3. Open blockers

**B1. Without the live 3D, the middle of the handoff is an empty screen.**
The phone is now hidden "while the dome covers it". When there is no dome, nothing is on stage.
- No WebGL: `nowebgl-1440/h-30.png` and `h-60.png` are a header on black.
- Model still loading (GLBs delayed, scrolled at 1.5 s): `late-3d-h45.png`, the same. The phone's
  computed opacity is 0 while the lens state is still `loading`.
Rounds 1 and 2 kept the phone on stage here. Hide the phone only when the canvas is live.

**B2. The stills in the build I was given are the old camera, and the new stills in the
repository have the phone's caption baked into them.**
- The server sends `poster-hero.webp` and `poster-face.webp` last modified 01:13. The repository
  files are from 01:47 and are different images. `poster-compare-hero.png` shows both: served on
  the left (grey board, hard slashes, orange sensor), repository on the right.
- So every load paints the round-2 camera first and swaps to the new one when the canvas arrives
  (`d1440/00a-early.png` against `d1440/00-landing.png`), and reduced motion and no-WebGL
  visitors only ever see the old one (`rm-1440/00-landing.png`, `nowebgl-1440/00-landing.png`).
- The repository stills carry the words "FULL WALKTHROUGH / TAP TO ENLARGE" inside the image,
  right of the dome (`poster-compare-hero.png`, fainter in `poster-compare-face.png`). At any
  size other than the one they were captured at, that prints a second caption.
Capture the stills without the DOM, and serve what is committed.

**B3. 375x667 prints things on things.**
- Landing: the "Join the beta" key sits on the phone's top-left corner. Key box x 177 to 296,
  y 310 to 351; phone box starts at x 215, y 313. `m375/00-landing.png`.
- Tour: the body copy's last line runs through the top rows of the ring.
  `m375/s-06-group-on-scene.png` ("the DVR and the cameras show." struck through by engraving),
  `m375/s-07-notes.png`.

## 4. Round-2 list, item by item

| Round-2 demand | Status | Evidence |
|---|---|---|
| Bubble: one soft highlight and a rim | Done | `dome-landing-2x.png` |
| Interior matte black, including the IR board | Done | `lab/dome-default.png` |
| LEDs as clear beads with a dim red core | Mostly: glass beads over dull red dies | `lab/dome-macro-bubble.png` |
| Sensor as a dark barrel, not an orange lamp | Done | `d1440/h-045.png` |
| Haze and dust in macro | Barely visible | `pair-macro.png` |
| Handoff resolves onto a real picture | Done | `d1440/h-085.png`, `h-090.png` |
| Copy clears before the dome moves | Done | `d1440/h-010.png`, `interact/e-wheel-085px.png` |
| Phone not poking out under the dome | Done (and caused B1) | `d1440/h-020.png` |
| No caption in transit | Done | `d1440/h-045.png` to `h-080.png` |
| Black in the barrel | **Not done** | `d1440/h-070.png`, `h-075.png` |
| No arcs through the opener | Done | `d1440/h-090.png`, `d1280/h-090.png` |
| Portrait: no list on the ring | Done, by dropping the list on portrait | `m390/s-06-group-on-scene.png` |
| Portrait: no count on the ring | Done, by dropping the count on portrait | |
| Portrait: no camera ghost behind the copy | Fainter, still there | `m390/s-03-cases-locations.png` |
| Whole dome on portrait landing and close | Done at 390 and 820. Pigtail clipped at 375 | `m390/00-landing.png` |
| A dome on the reduced-motion mobile page | Present, misplaced (section 9) | `rm-390/00-landing.png` |
| Nothing on top of a key | Done on wide reduced motion. New case at 375 (B3) | `rm-1440/00-landing.png` |
| Name the signature frame | Done, and it is a good one | `d1440/h-060.png` |
| Close goes face-on and shows it large | Pose changed. Not large | `close-2x.png` |
| Dome at the scale the lane promises | Unchanged | `d1440/00-landing.png` |
| Dome clear of the rule | About 16 px clear | `dome-landing-2x.png` |
| Cable out of the key | The plug now stops 19 px from the key, level with it | `d1440/00-landing.png` |
| Shed shared furniture | Masthead nav moved right in mono. Rest unchanged | |
| Masked camera: one way or the other | Darker. Reads as a block beside the ring | `d1440/s-03-cases-locations.png` |
| Openers not on black phones | Done | `d1440/s-15-*.png`, `s-21-*.png` |
| Rest in the group of 8 | Not done (declared) | |
| Landing draws nothing at rest | Done: 0 clears in 6 s | `interact/report.json` |
| Walkthrough under 2.5 MB | 3.7 MB, half of what it was | `d1440/report.json` |

## 5. Dimension 1: the dome (8)

**At a glance:** unmistakable. Cover the copy and the phone and it is a ceiling camera.

**Beside the photos at thumbnail size** (`thumbs-threequarter.png`): the landing dome now sits
with 15, 17, 07 and 14 as one of the set. Dark ball, white puck, bright rim, lights round a lens.
The slashes and the grey board that gave it away in round 2 are gone. The lab views beside 02, 13
and 08 pass too. Face-on beside 12 and 11 (`thumbs-faceon.png`): passes.

**In macro beside 19** (`pair-macro.png`): same object, still plainly a render. Three things:
- **The highlight has no shape.** It is a soft white cloud over the top LED and part of the
  barrel (`d1440/h-045.png`, `h-050.png`). A reflection has edges: a window, a strip, a panel,
  bent along the curve and falling off to one side. As drawn it reads as a smear on the glass.
- The LED lenses are perfectly clear with a red square inside. In 15, 17 and 19 the beads are
  milky.
- No dust, no haze, no fingerprint at the size where they would show.

Small: triangles are now 153,746 against a budget of about 150k (56 draw calls).

## 6. Dimension 2: the handoff (8)

With the 3D live, this now works as a sequence: copy leaves (`h-010`), the dome crosses to the
phone's place and faces the viewer (`h-020` to `h-035`), through the bubble and past the LEDs
(`h-040` to `h-055`), the eye fills the frame with the phone in it (`h-060`), iris, dark, and the
picture resolves as the first real clip (`h-085`, `h-090`). Forward and reverse match
(`h-060.png` = `r-060.png`).

Still short:
1. **The dark is still not dark.** `h-070.png` and `h-075.png`: charcoal slabs on a diagonal and
   an olive vertical band, for about 15% of the move. Rounds 1 and 2 both flagged the interior.
   Black, with one glint at most.
2. **The masthead is unreadable over the housing.** The nav moved to the right, which is where
   the dome travels. `h-035.png`: "FEATURES" and "LIVE DEMO" in white on the white housing.
   Same at `d1280/h-030.png`. The beta link is the one action that must survive every frame.
3. **The picture in the lens lies on its side.** `h-060.png`: the phone's screen is mirrored and
   turned about 100 degrees, so its text reads sideways and backwards. Mirrored is right for a
   reflection. Sideways is not needed. Upright, it reads a beat sooner.
4. **The signature frame is legible for a short stretch.** At 45% the picture in the lens is
   still a small blue patch (`h-045.png`), it reads as a phone screen from about 55%
   (`h-055.png`), and by 65% it is gone (`h-065.png`). Let it hold longer.
5. The iris is still a dark square with a hairline edge (`h-065.png`). Declared as a known gap.

## 7. Dimensions 3, 4, 5 and 8 (8, 8, 7, 8)

**Tour (8).** Clean on desktop now. `d1440/s-03-cases-locations.png` is a composed frame, the
ring rows hit what they show, openers land on real clips, the handset shifts pose between steps
and the screen racks. Short of 9: the ring is still a fifth of the width with an empty middle
third; the block beside the ring is neither a recognisable camera interior nor absent; the
"next part" key on portrait uses the same arrow as "next" (`m390/s-03-cases-locations.png`, three
keys, two identical glyphs); on portrait the tour header jams (logo, FEATURES, Listen and JOIN
in 335 px at 375 wide, 14 px between the logo's box and FEATURES: `m375/s-07-notes.png`).

**Type (8).** The cover reads as an edited page and the tour's system is consistent. Short of 9:
kicker and lead-in still say the product name twice 40 px apart; the landing statement is
lowercase and the close is capitalised; the mono masthead fails over the housing (6.2).

**Flow (7).** 17.4 viewports, first feature at 1.5, openers on real clips. Unchanged: the group
of 8 runs eight like stops with no rest, and the first feature after the first opener is an
empty screen (`d1440/s-02-dashboard.png`). The footage does not exist, and the placeholder is
honest and well set. Twelve of 23 right-hand halves are still a black rectangle, and that is
what the owner will scroll through today.

**Distinctiveness (8).** The handoff now has a frame nobody else has, and the lane boundaries
hold: no pan, nothing taken apart, no callouts, LEDs constant, no rail. Short of 9 because the
two places a visitor rests, the cover and the close, do not show it. On the cover the dome is
380 px across under a 132 px headline. At the close the picture in the lens is about 25 px
(`close-2x.png`). The page's best idea lives only in transit.

## 8. Dimension 7: performance and robustness (7)

| Fact | Value |
|---|---|
| Canvas clears in 6 s at rest: landing / tour / close | 0 / 0 / 0 |
| Transferred after the full scroll | 5,714 KB in 71 requests, of which walkthrough.mp4 3,714 KB |
| Models | lens.glb 258 KB, dome.glb 212 KB |
| Landing view | 56 draw calls, 153,746 triangles |
| LCP | poster, 184 ms local |
| Layout shift | 0.0008 |
| Console through load and scroll, desktop and mobile | clean |
| History after three key steps | unchanged |

The render loop and the walkthrough weight were both fixed. The score is held down by B1 and B2:
a page that goes blank when the model is late is a robustness failure whatever the numbers say.

## 9. Dimension 6: craft (7)

Fixed since round 2: list and count on the ring, dome whole on portrait, close pose, caption in
transit, plug on the key under reduced motion, arcs through the opener.

Open, besides the three blockers:
1. **Reduced motion at 390: the header has dropped to y = 84 with an empty band above it, and
   the dome still starts at y = 76, underneath the logo row.** `rm-390/00-landing.png`. The
   header is `position: absolute` there. The headline then starts at y = 440, so the first screen
   is a header, a small dome and a kicker.
2. Portrait tour: the camera ghost is still behind the body copy
   (`m390/s-03-cases-locations.png`, a pale bar through "recordings for each").
3. Tab order on landing is still header, phone, then the two keys.
4. The plug sits level with the "Join the beta" key, 19 px to its right
   (`d1440/00-landing.png`). It no longer touches. It still points at it.
5. Portrait openers have no list of their features at all now. The header menu covers it, but
   the opener lost its content rather than getting a layout.

## 10. Demands for round 4, in order

1. **Make every no-3D path whole.** Phone stays on stage whenever the canvas is not live; stills
   match the live model, carry no baked text, and are the ones actually served.
   (`nowebgl-1440/h-30.png`, `late-3d-h45.png`, `poster-compare-hero.png`,
   `d1440/00a-early.png`)
2. **Small screens and reduced motion.** Nothing on the phone or the ring at 375x667; header at
   the top and clear of the dome under reduced motion; no ghost behind portrait copy; a distinct
   glyph for "next part"; a tour header that fits. (`m375/00-landing.png`,
   `m375/s-06-group-on-scene.png`, `rm-390/00-landing.png`, `m390/s-03-cases-locations.png`)
3. **Put the signature frame where the visitor rests.** The close should be that frame: down the
   lens, large, the phone's picture readable in the eye. Give the cover's dome real scale. Turn
   the picture upright and hold it longer in the handoff. (`close-2x.png`,
   `d1440/00-landing.png`, `d1440/h-060.png`)
4. **Finish the handoff's weak frames.** Black in the barrel, a masthead that reads over the
   housing, an iris with an edge. (`d1440/h-075.png`, `d1440/h-035.png`, `d1440/h-065.png`)
5. **Macro realism and pacing.** A highlight with a shape, milky LED beads, dust at macro size;
   triangles back under 150k; a rest inside the group of 8. (`pair-macro.png`,
   `d1440/h-045.png`, `d1440/s-10-dvr-retention.png`)

For a 9 on each line: (1) the macro frame holds up beside photo 19; (2) all 21 handoff positions
are composed, including the dark; (3) and (5) the group of 8 breathes and the ring has presence;
(4) one voice on the cover and a masthead that always reads; (6) and (7) B1 to B3 closed and
375x667 clean; (8) the signature frame is on the cover or the close, not only in between.

## 11. Housekeeping

`/m390.log` (690 bytes, written by my mistake in round 1) is still at the filesystem root. I
cannot remove it.
