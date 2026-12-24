# The Varifocal · checker round 4

Build under review: `concept/glass` @ `c6e2016`, as served at `http://localhost:3300/` (23 features in
groups of 4, 8, 5, 3, 3; a second opener half way through the group of 8, so 31 stops).

All frames are in `/tmp/claude-0/s/085726361098/scratchpad/checker/r4/`. Paths below are relative
to that folder.

## 1. Verdict

**REVISE.** Two dimensions reach 9. Six do not, and one blocker is open (section 3).

| 1 Reads as a dome camera, looks real | 2 Handoff | 3 Tour choreography | 4 Type and spacing | 5 Flow at 23 | 6 Craft | 7 Performance and robustness | 8 Distinctiveness |
|---|---|---|---|---|---|---|---|
| 9 | 8 | 8 | 8 | 8 | 7 | 9 | 8 |

All three round-3 blockers are closed and verified. The model is finished as far as this page
needs it. The handoff's signature frame is now properly legible (`d1440/h-060.png`: the app's
screen, upright, in the camera's eye). What is short is concentrated in two places: the close,
which was enlarged and now sits on its own copy, and a handful of items that have been on this
list for two rounds without moving (the cover's furniture, the ring's size, the masthead).

## 2. What I looked at

- 1440x900: landing at 0.7 s and 10 s, 21 handoff positions, all 31 stops, 5 reverse positions,
  page end (`d1440/`). 1280x720, 1920x1080, 1024x768 (`d1280/`, `d1920/`, `t1024/`).
- 390x844 at DPR 2 with touch: landing, 10 handoff positions, 13 stops, page end (`m390/`).
  375x667 (`m375/`, `m375b/`). 820x1180 (`t820/`).
- No WebGL at 1440 (`nowebgl-1440/`), and what the phone shows through the handoff without it
  (`nowebgl-phone-*.png`). Reduced motion at 1440, 390 and 375 (`rm-1440/`, `rm-390/`, `rm-375/`).
  Models delayed 25 s with an immediate scroll (`late-3d-h45.png`).
- Served stills against the repository's (identical this round), viewed on the page ground
  (`posters-served.png`).
- Render counts at rest, hit boxes, keys, history, tab order, enlarge, real wheel stops
  (`interact/`). Computed blend mode and stacking of the masthead (`nav-over-housing-2x.png`).
- The dome alone from 12 angles (`lab/`), DPR-2 page frames, thumbnail sheets beside the photos
  (`thumbs-threequarter.png`, `thumbs-faceon.png`, `pair-macro.png`).

Not tested: `/prototype?features=30`, landscape phone, narration.

## 3. Open blocker

**The close sits on its own copy, at both desktop sizes, with and without WebGL.**
- 1440x900 (`d1440/s-30-try-dvren.png`): the housing covers the end of the lede's first line
  ("…or join the beta t▯ use"), the rule runs into the housing, the "Join the beta" key touches
  the housing's edge, and the plug sits directly under the "Try the demo" key with its cable
  running under "Join the beta".
- 1280x720 (`d1280/s-30-try-dvren.png`): the same, tighter. "to use" is under the dome.
- No WebGL (`nowebgl-1440/s-30-try-dvren.png`): the same, as a still.
- 390x844 and 375x667 (`m390/s-30-try-dvren.png`, `m375b/s-30-try-dvren.png`): nothing overlaps,
  but about a third of the dome is off the left edge. Round 3 had it whole at 390.

This is the page's last frame and its second call to action. Round 1 flagged the same collision
with the bare lens; round 2 fixed it; making the dome bigger brought it back.

## 4. Round-3 list, item by item

| Round-3 item | Status | Evidence |
|---|---|---|
| B1 phone vanishes with no live 3D | **Closed.** Phone stays on stage with no WebGL and while the model loads | `nowebgl-1440/h-30.png`, `h-60.png`; `late-3d-h45.png` (phone opacity 1, state `loading`) |
| B2 stale stills, caption baked in | **Closed** for the hero still: served file equals the repository's, matches the live model, first paint no longer swaps cameras. The face still has the caption faintly at its right edge | `d1440/00a-early.png` = `00-landing.png`; `posters-served.png` |
| B3 375x667 overlaps | **Closed.** Keys end at y 334, phone starts at y 372; body ends at y 492, ring starts at y 500 | `m375/00-landing.png`, `m375/s-06-*.png` |
| Reduced motion 390: header dropped, dome under logo | Fixed | `rm-390/00-landing.png`, `rm-375/00-landing.png` |
| Portrait: ghost behind copy | Fixed | `m390/s-03-cases-locations.png` |
| Portrait: distinct "next part" glyph | Fixed (double chevron) | `m390/s-03-cases-locations.png` |
| Tour header fits at 375 | **Not fixed.** "DVREN" and "FEATURES" touch | `m375-header-crop.png` |
| Close is the signature frame, large | Dome larger. Picture in the eye about 50 px, not readable. And see section 3 | `close-2x.png`, `close-lens-crop.png` |
| Cover's dome at real scale | Unchanged | `d1440/00-landing.png` |
| Picture in the lens upright, held longer | Done. Upright, unmirrored, readable from about 55% | `d1440/h-055.png`, `h-060.png` |
| Black in the barrel | Done | `d1440/h-070.png`, `h-075.png` |
| Masthead reads over the housing | **Not fixed.** Still white on white | `d1440/h-035.png`, `nav-over-housing-2x.png` |
| Iris with an edge | Now a dim plate in the dark. Acceptable | `d1440/h-065.png` |
| Highlight with a shape | Done: a rounded softbox with an inner copy | `d1440/h-045.png` |
| Milky LED beads | Done: stepped, slightly frosted | `lab/dome-macro-bubble-ir0.png` |
| Dust at macro size | Not visible | `pair-macro.png` |
| Triangles under 150k | Done: 146,834 | `lab` probe |
| Rest inside the group of 8 | Done: a second opener at the half-way point | `d1440/s-11-group-on-scene-continued.png` |
| Tab order: actions before the phone | Unchanged | `interact/report.json` |
| Plug pointing at the cover's key | Unchanged | `d1440/00-landing.png` |
| Portrait openers have no list | Unchanged | `m390/s-06-group-on-scene.png` |

## 5. Dimension 1: the dome (9)

- **Glance:** a ceiling security camera. No hesitation.
- **Thumbnail beside 15, 17, 10, 07, 14 and 02, 13, 08** (`thumbs-threequarter.png`): one of the
  set. Face-on beside 12 and 11 (`thumbs-faceon.png`): passes.
- **Macro beside 19** (`pair-macro.png`): the highlight now reads as a window in a curved
  surface, the collimators as moulded lenses, the interior as black plastic. It holds up as a
  clean studio shot of the same class of object. It is cleaner than any real one: there is still
  no dust or haze at the size where they would show. That is polish, not a reason to hold the
  score.
- Budget met: 56 draw calls, 146,834 triangles.

One thing to watch on the cover: the bubble's rim is now so faint against the ground that the LED
board can read as hanging in the open (`dome-landing-2x.png`). A little more rim at that pose
would put the glass back.

## 6. Dimension 2: the handoff (8)

Every position from 0% to 100% is now a deliberate frame, forward and back (`d1440/h-*.png`,
`r-*.png`), and it degrades properly: without the canvas the phone simply stays and the clip
changes (`nowebgl-phone-450.png`, `nowebgl-phone-760.png`).

Short of 9:
1. **The masthead is unreadable while the housing passes under it.** `d1440/h-030.png`,
   `h-035.png`, `d1280/h-030.png`; enlarged in `nav-over-housing-2x.png`: "FEATURES" and "LIVE
   DEMO" are white on the white housing. The stated fix is present in the styles but has no
   visible effect: the blend mode is computed on the links, and their parent header is a
   positioned layer with its own z-index, so there is nothing beneath them inside that layer to
   invert against. This was demand 4 last round.
2. **Two positions are a black screen with a header** (`h-070.png`, `h-075.png`), about a tenth
   of the move. Black is right. Empty is not quite: one receding glint, or the iris edge falling
   away, would make it read as "inside" rather than "blank" to someone who stops there.

## 7. Dimensions 3, 4, 5 and 8 (8, 8, 8, 8)

**Tour (8).** Desktop stops are clean and the portrait ones are now clean too
(`m390/s-03-cases-locations.png`). Unmoved since round 2: the ring is a fifth of the width beside
an empty middle third (`d1440/s-11-group-on-scene-continued.png`); the dark block beside it is
neither a camera interior nor absent; portrait openers carry no list of their features.

**Type (8).** Unmoved since round 2: the kicker and the lead-in say the product name twice 40 px
apart; the cover's statement is lowercase and the close's is capitalised; header, kicker, lede,
keys and scroll cue are the Calibrator's. New: the masthead fails over the housing (6.1).

**Flow (8, up from 7).** The half-way opener gives the long group a breath and its list of what
is left is useful (`d1440/s-11-group-on-scene-continued.png`). Its words are not: "Half way. Keep
going." and "On scene: 4 down, 4 to go." talk about the page, not the job, and tell the visitor
they are in a slog. The brief's copy rule is "what the officer does and what they get". The first
four On-scene features are the visit and the clock; the last four are the recorder and the
media. Say that. Also unchanged: the first feature of the tour is an empty screen
(`d1440/s-02-dashboard.png`). The footage does not exist; the dashboard is in the walkthrough,
and a still from it would serve until the clip lands.

**Distinctiveness (8).** The frame at 55 to 62% of the handoff is this concept's and nobody
else's. It is still only in transit. The cover's dome is 380 px under a 132 px headline, and at
the close the picture in the eye is about 50 px of coloured streaks (`close-lens-crop.png`). My
bar from round 3 stands: the signature frame has to be on the cover or the close.

## 8. Dimension 6: craft (7)

Closed this round: the three blockers, the portrait ghost, the reduced-motion header, the "next
part" glyph, first-paint camera swap.

Open:
1. The close (section 3). Blocker.
2. 375x667 tour header: "DVREN" runs straight into "FEATURES" when Listen is present
   (`m375-header-crop.png`).
3. The face still carries "FULL WALKTHROUGH / TAP" faintly at its right edge
   (`posters-served.png`, right-hand image).
4. Tab order on landing: header, phone, then the two keys.
5. The plug still points at the cover's "Join the beta" key, level with it.

## 9. Dimension 7: performance and robustness (9)

| Fact | Value |
|---|---|
| Transferred 12 s after load | 1,412 KB in 41 requests |
| Transferred after the full scroll | 5,731 KB in 72 requests, of which walkthrough.mp4 3,714 KB |
| Models | lens.glb 258 KB, dome.glb 199 KB |
| Landing view | 56 draw calls, 146,834 triangles |
| Canvas clears in 6 s at rest: landing / tour / close | 0 / 0 / 0 |
| LCP | still, 148 ms local |
| Layout shift | none recorded |
| Console through load and scroll, desktop and mobile | clean |
| No WebGL / model late | page whole, phone on stage throughout |
| History after three key steps | unchanged |

Every budget in the brief is met and both degraded paths are whole. Not judged: with the models
held for 25 s the state was still `loading` 6 s after release; I put that down to this
container's software renderer.

## 10. Demands for round 5, in order

1. **Recompose the close at every size.** No copy under the dome, keys clear of the housing,
   plug away from the keys, whole dome on portrait, clean face still. And make it the signature
   frame: the phone's picture readable in the eye at rest. (`d1440/s-30-try-dvren.png`,
   `d1280/s-30-try-dvren.png`, `m390/s-30-try-dvren.png`, `close-lens-crop.png`,
   `posters-served.png`)
2. **A masthead that reads over the housing**, and something in the two black positions.
   (`nav-over-housing-2x.png`, `d1440/h-035.png`, `d1440/h-070.png`)
3. **The cover.** Dome at real scale; one voice (drop the kicker or the lead-in, settle the
   capitalisation); plug away from the key; shed what it still shares with the Calibrator.
   (`d1440/00-landing.png`, `dome-landing-2x.png`)
4. **The tour's standing items.** A ring with presence and a middle third that is used; the
   block beside the ring resolved; a list on portrait openers; a half-way opener that names the
   work; a walkthrough still for the first feature. (`d1440/s-11-group-on-scene-continued.png`,
   `m390/s-06-group-on-scene.png`, `d1440/s-02-dashboard.png`)
5. **Small craft.** 375 header, tab order, a little rim on the cover's bubble, dust at macro.
   (`m375-header-crop.png`, `interact/report.json`, `pair-macro.png`)

Items 3 and 4 have now stood for two rounds. They are what separates 8 from 9 on four of the
eight lines, and four rounds remain.

## 11. Housekeeping

`/m390.log` (690 bytes, written by my mistake in round 1) is still at the filesystem root. I
cannot remove it.
