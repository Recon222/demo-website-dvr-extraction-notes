# The Watch · checker · round 3

Verdict: **REVISE**. This is now a page I would put in front of the owner. It is not at nine across
the board, and one overlap on short phones has to go before it can be approved.

## What was judged

- Commit `80df5c0`, the production build on `localhost:3000` (`.next/BUILD_ID` 01:09 UTC). The tree
  was frozen for the whole round: `git status` clean at 01:28, nothing under `public/` touched.
- `/` on the shared catalog: 23 features, 5 groups, 31 stops. Real footage is in: an 87 s
  walkthrough and clips for the 11 original features. 12 features show slates by design and are
  not held against the page.
- Two scoring rules from the owner's side were applied as written.
  - Camera: scored against the 40 photographs in `.reference/hardware/`, in a mixed line-up at
    thumbnail size (`sheet-lineup.png`).
  - Landing: compared with the base Calibrator hero. I built `51fe210` in a scratch copy, served
    it on another port, and captured both landings with their 3D object hidden
    (`sheet-landing-vs-base.png`).
- Frame paths are under `/tmp/claude-0/s/216177503795/scratchpad/checker/r3/`.

## Scores

| # | Dimension | R1 | R2 | R3 | Why |
|---|---|---|---|---|---|
| 1 | Lens reads as CCTV and looks real | 6 | 7 | 8 | Passes the thumbnail line-up as a turret. A chrome, speckled ball and glass that veils to grey still give it away. |
| 2 | Lens-to-phone handoff | 6 | 7 | 8 | One clean move, the prior screen held under the multi-view. Stray slivers of the headline hang in the empty column. |
| 3 | Tour choreography | 5 | 7 | 8 | 44 of 44 arbitrary stops at rest in 700 ms, no reversal anywhere. The column is still empty at the middle of every transit. |
| 4 | Typography and spacing | 6 | 7 | 8 | The landing is its own now. A few joins are tight, and the short-phone close overlaps. |
| 5 | Flow and pacing at 23 | 6 | 7 | 8 | Index on the landing, five openers, a real wall. The eight-channel group is a long run of one frame. |
| 6 | Craft | 4 | 6 | 7 | Listen, labels, matrix, sweep all fixed. Four small faults remain, one of them on the last screen of a short phone. |
| 7 | Performance and robustness | 7 | 7 | 8 | Landing is 909 KB without the video, fonts and wall images fixed. The hero video is 7.6 MB at 1080 px wide. |
| 8 | Distinctiveness | 7 | 8 | 8 | Clearly not the Calibrator and not a sibling. The grid is still decoration. |

## The two rules

**Camera against real hardware.** The rebuild is the right object: white conical shroud cut on
the slant, a ball seated in it with a dark gap, a flat black face that takes most of the ball, a
small lens, a pinhole, a lock screw, a printed mark. In `sheet-lineup.png` the renders sit among
Dahua, Amcrest, Annke, Uniview and TP-Link units and read as the same kind of thing at 200 px.
That clears the bar of six. What keeps it from nine, each visible in the line-up:

- The ball is polished metal with a speckled surface. Every reference has a ball in the body
  colour, satin. The chrome crescent between shroud and face is the first thing that marks the
  render (`bench/c-tq-right-day.png`, `crop-landing-cam.png`).
- The front glass turns an even mid grey once the ball is turned (`bench/c-tq-left-day.png`,
  `bench/c-low-tilt.png`, and on the page during the power-on sweep,
  `load-home-d1440/big2000.png`). Real black glass stays black and carries small hard
  reflections (reference 26, 17, 36).
- The white is one flat value. The photos are slightly warm or grey and pick up their
  surroundings. There is no visible seam between band and shroud at page scale.

**Landing against the Calibrator hero.** With the 3D objects hidden the two landings cannot be
confused (`sheet-landing-vs-base.png`, lower row). The base is a kicker, a three-line 72 px
headline, a paragraph and two keys, centred on the left. This one is a five-row group index with
channel counts at top left, a 120 px two-line headline set on the bottom, a rule, and one action
row beneath it, on a visible column grid hanging from the mount line. The cap of six on
dimensions 4 and 8 does not apply. It is in the technical lane and not in the editorial or
timeline ones.

## Open blocker

**The close overlaps on a short phone.** At 390x700 the closing paragraph is drawn across the
bottom of the handset (`cite/home-390x700-close.png`, `crop-390x700-close.png`). The same fault
was fixed on the landing this round and left on the last screen.

## Five demands

### 1. Clear the last craft faults

Frames: `cite/home-390x700-close.png`, `tr-home-d1440/p0_50.png`,
`rm-home-d1440/rm-01-group-request.png`, `rm-home-m390/rm-00-start.png`,
`cite/home-1440-wall.png`.

- The blocker above. Test 390x664 as well.
- During the handoff two short white bars float in the empty copy column, at about 523,493 and
  315,605 at 1440x900 (`p0_50.png`, and again in `misc/nowebgl-blocked-mid-0_5.png`). They are
  the edges of the two masked headline lines. They stay from about 0.4 to 0.9 of the move.
- Reduced motion: jumping to a stop still lands its kicker under the fixed header
  (`rm-01-group-request.png`, `rm-02-dashboard.png`, `rm-29-channels.png`). Carried from round 2.
- Reduced motion on a phone: the hero still has no handset and the lower half of the first
  screen is empty (`rm-home-m390/rm-00-start.png`). Carried from round 2.
- At 1440 the sixth group key on the wall still wraps alone to a second row that touches the
  tiles (2 px gap), and the fourth key sits against the camera (`cite/home-1440-wall.png`).

### 2. Take the camera the rest of the way to the photographs

Frames: `sheet-lineup.png`, `bench/c-tq-left-day.png`, `load-home-d1440/big2000.png`,
`crop-landing-cam.png`.

Paint the ball in the body colour, satin, with no speckle, and keep the knurled bezel as the one
metal part if you want the Calibrator's machining on it. Make the glass hold black at every pan
and tilt the page can reach, with one small sharp reflection instead of a grey film. Give the
white a little warmth and a soft falloff toward the ceiling, and let the band seam cast a line.
Next round I will rebuild the line-up from page frames, not the bench. I should not be able to
pick the renders out at 200 px.

### 3. Make the handoff's handset and labels agree, and start the hero on content

Frames: `tr-home-d1440/p0_50.png`, `land-phones.png`.

- Mid-move the plate already reads `MULTI-VIEW · THE REQUEST` while the handset is still the
  walkthrough (`p0_50.png`). Change the plate when the tiles arrive.
- The hero poster is a full case list. Playback then opens on a biometric lock screen and, a
  few seconds in, an empty list reading "No cases yet" (`land-phones.png`, frames one to
  three). The first five seconds of the first screen show an empty product. Start playback at
  a populated moment, or cut the opening, and take the poster from the frame it starts on.

### 4. Put the hero video on a diet

Data: `load-home-d1440/load.json` and the `MEDIA` line of `load.js`.

Without the video the landing is now 909 KB (JS 361, camera 364, poster and thumbnails 76, fonts 65), down
from 3.30 MB. The walkthrough is 1080x2348, 87 s, 7.58 MB, loaded with the browser's default
preload on the hero: 3.5 MB arrived in the first 6.5 s here. The handset is 311 px wide on
desktop and 218 px on a phone. A 720 px encode is ample at 3x and roughly half the weight. The
clips are the same size (0.85 to 1.9 MB each) and are correctly held to the active one and the
next. Also report long tasks at scene start on real hardware: here they are 375 ms and 1,003 ms
under software rendering, which says nothing either way.

### 5. Make the grid read something

Frames: `home-d1440/00b-landing-settled.png`, `home-d1440/07-notes.png`.

The column lines and the letters A, C and D are the technical lane's furniture, and at the
moment they label nothing: there is no B, and nothing on the page refers to a column. The mount
line already carries a pan scale whose index follows the camera. That is the one live
instrument on the page and the best piece of Calibrator in it. Extend it: a small mono readout
on the mount line that reports what the camera is doing (pan, tilt, IR, channel), changing with
the scroll. Then the grid is an instrument panel, the landing has a signature beyond the object,
and dimension 8 has its way to nine. While there: on the landing the kicker sits on the first
rule of the index (about 10 px), and the index rows are small type beside a 120 px headline.

## What would make each dimension a nine

| # | Missing for 9 |
|---|---|
| 1 | Demand 2. |
| 2 | No slivers, plate in step with the picture, hero opening on content, and the light's arrival doing something to the tiles. |
| 3 | An overlap between exit and entrance so the copy column is never empty at the middle of a transit, plus the same test results on real hardware. |
| 4 | The tight joins in demands 1 and 5, and no overlap at any phone height. |
| 5 | A reason to stay through the eight-channel group: a way to skip a group from its opener, or some change of frame inside a long run. |
| 6 | Demand 1, all of it. |
| 7 | Demand 4. |
| 8 | Demand 5. |

## Round-2 demands, checked

| Round-2 item | Status |
|---|---|
| Finish the move at once, own tween | **Fixed.** Self-scroll starts 200 to 360 ms after the hand stops here, picture at rest in 390 to 740 ms at 30 to 40 fps. 44 of 44 offsets at rest at 700 ms. |
| Listen invisible | **Fixed.** Visible at 1232,18 on desktop and in the header on phones, and it now follows the header in tab order. |
| 390x700 landing overlap | **Fixed on the landing** (the paragraph is dropped at that height). **Not on the close.** |
| Mobile matrix overlapping targets | **Resolved.** Inactive groups are indicators with no pointer events. Only the active group's cells take taps. |
| Reduced-motion anchors under the header | **Open.** |
| Mobile reduced-motion hero without handset | **Open.** |
| Sweep over the poster | **Fixed.** No double image in `sheet-load.png`. |
| Face whites out at wide pan | **Changed.** No white-out at the wall or the close keys. A grey film instead (demand 2). |
| Bevel clipped white, barcode knurl, orange gasket | **Gone** with the rebuild. |
| Handset triple blend in the handoff | **Fixed.** The walkthrough stays under the multi-view. |
| Handset halo | **Reduced.** Acceptable. |
| Wall labels cut | **Fixed.** Two lines everywhere, including phones and the dialog. |
| Wall posters on landing | **Fixed.** Thumbnails of 6 to 14 KB, three fetched on landing. |
| Unused font preloads | **Fixed.** 65 KB of fonts on `/`. |
| Wrapped wall key touching the tiles | **Open.** |

## Passed again

Wheel notches, steady stream and flings both ways (0 reversals, nothing backward), the 18 px
nudge, six cold deep links, no WebGL by parameter and by refused context (no 3D chunk fetched,
stills match the live picture), forced context loss, keyboard order and focus on landing,
feature, dialog and enlarged handset, arrow keys with hash updates, clean console in every mode,
CLS 0.0007, `/demo`, `/beta`, `/roadmap`, `/privacy`, `/features` all 200.

## Measurements

| What | Value |
|---|---|
| Page height | 19,944 px at 1440x900, 15,955 at 1280x720, 18,703 at 390x844, 15,512 at 390x700 |
| Reduced motion | 19,154 px at 1440x900, 13,225 at 390x844 |
| Handset | 311x650 at 1440, 249x520 at 1280, 218x456 at 390x844, 194x404 at 390x700 |
| Landing type | headline 119.5 px at 1440, 95.6 at 1280, 36.7 at 390 |
| Tour type at 1440 | headline 82.1, body 20.2, kicker 13.5 px |
| Landing transfer without video | 909 KB |
| Hero video | 7.58 MB, 1080x2348, 87 s, 696 kbps. 3.5 MB received in 6.5 s |
| Camera payload | GLB 115 KB, AO 118 KB, HDR 66 KB, three posters 64 KB |
| LCP / CLS | poster at 196 ms (local), 0.0007 |
| Time to rest after stopping between plateaus | 390 to 740 ms here |

## What I ran

`stops.js` at 1440x900, 1280x720 and 390x844 (31 stops each), `final.js` for cited frames and
390x700, `transit.js` (held frames, now with a simulated held finger because the page finishes
moves within 80 ms), `offsets.js`, `wheel.js`, `wobble.js`, `settle.js`, `load.js` with media
bytes, `bench.js` and `benchwhite.js` (ten poses, four on a light ground for the line-up),
`basecmp.js` (base Calibrator against this landing), `misc.js` (deep links, no WebGL, context
loss, keyboard, dialog, enlarge, rocker, hover), `reduced.js` at 1440 and 390.

Not done: real GPU timing, touch momentum against the self-scroll on iOS, Safari.
