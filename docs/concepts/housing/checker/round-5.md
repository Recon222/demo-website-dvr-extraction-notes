# The Watch · checker · round 5

Verdict: **REVISE**, on one thing. The page has earned nine on every dimension. I am not approving
yet because the film the owner will judge from opens on a broken half second.

## What was judged

- The production build of `fdf8d8b` on `localhost:3000` (`.next/BUILD_ID` 02:08 UTC). The head
  commit `27f2b8b` recaptures only the preview. Tree clean and unchanged at 02:32.
- 32 stops now: the `On scene` group has a second look at its midpoint.
- Frame paths are under `/tmp/claude-0/s/216177503795/scratchpad/checker/r5/`.

## Scores

| # | Dimension | R1 | R2 | R3 | R4 | R5 |
|---|---|---|---|---|---|---|
| 1 | Lens reads as CCTV and looks real | 6 | 7 | 8 | 9 | **9** |
| 2 | Lens-to-phone handoff | 6 | 7 | 8 | 8 | **9** |
| 3 | Tour choreography | 5 | 7 | 8 | 9 | **9** |
| 4 | Typography and spacing | 6 | 7 | 8 | 8 | **9** |
| 5 | Flow and pacing at 23 | 6 | 7 | 8 | 8 | **9** |
| 6 | Craft | 4 | 6 | 7 | 8 | **9** |
| 7 | Performance and robustness | 7 | 7 | 8 | 8 | **9** |
| 8 | Distinctiveness | 7 | 8 | 8 | 9 | **9** |

## The one blocker

**The owner's film opens on a tumbling camera and a readout of eleven million degrees.**

Frames taken from `docs/concepts/housing/preview/scroll-1440x900.mp4` at 0, 0.2 and 0.4 s
(`sheet-film-first.png`, `film/first-0.png`, `film/first-0.2.png`, `film/first-0.4.png`):

- 0.0 s: the camera is turned so its face is gone. The readout shows the tails of two numbers
  too long to fit, ending `…259175582°` and `…949029378°`.
- 0.2 s: `+11780610°` and `-1493605°`.
- 0.4 s: `+2963°` and `-318°`, the camera on its side.
- 0.7 s: `+000°`, `058°`, as it should be.

The cause is the capture, not the page. `tools/preview/capture.cjs` installs Playwright's clock
1.5 s after load, in the middle of the power-on sweep, and the sweep's time base jumps. I could
not make the page do this by any real means: frozen for 6 s and for 30 s in the middle of the
sweep, it wakes at `+000° / 058°` every time, and a frozen scroll finishes its move on waking
(`freeze.js`, `freeze2.js`, no console errors).

It still has to go before the owner sees it. The first thing the film shows is the page's
signature instrument printing nonsense.

- Recapture with the clock installed before navigation, or after the sweep has ended.
- Clamp the sweep's progress to its range and the readout to the mount's travel (pan ±58, tilt
  8 to 58), so no time base, real or fake, can print a number the hardware could not reach.

Once the film is clean I expect to approve. Nothing else below is a condition.

## Your points, checked

- **Wall keys and kicker (4, 6).** Fixed. One key row at 1440 and at 1280, 23 px and 18 px above
  the tiles, 14 px on a phone (measured). The landing kicker now stands about 30 px clear of
  the index. The same reset fix restored the spacing on openers, the slate and the dialog panel
  (`cite/home-1440-wall.png`, `cite/home-1440-dialog.png`, `cite/home-390-dialog.png`).
- **Readout (6).** Fixed. It follows the drawn pose through the sweep: I read -015°, +014°,
  +004°, then +000° over the first three and a half seconds (`sweep.js`, `sheet-sweep.png`).
- **Tiles one by one (2).** Fixed. At 0.7 of the move one tile is on, at 0.8 three, at 0.9
  four, each opaque from the moment it appears, over the picture that was there
  (`tr-home-d1440/p0_60.png`, `p0_65.png`, `p0_70.png`).
- **Poster held through the sweep (2).** Fixed. No video element and no request for the file
  until 4.5 s after load. Then `preload="metadata"` and play. Every landing frame I took before
  that shows the populated list (`home-d1440/00b-landing-settled.png`). The preview stills 01,
  06 and 07 now show it too (`sheet-preview.png`).
- **Second look (5).** Good. `group-on-scene-2`: "Group 02 / Continued", "4 of 8 watched. 4 to
  go.", the four watched tiles dimmed and ticked, the next one picked from its own cell
  (`home-d1440/11-group-on-scene-2.png`, `tr-home-d1440/p11_50.png`). Longest run of features is
  now five. It deep-links and takes arrow keys like any stop.
- **Clips (7).** Eleven clips at 720x1566, 4.76 MB together. With the walkthrough, 8.57 MB of
  video on disk, down from 20.8.
- **No number from real hardware (7).** Accepted, and enough for nine. The brief itself says
  frame rates here mean nothing and asks for draw calls, triangles, textures, bytes and long
  tasks instead. I checked the claims myself by counting GL calls (`gl.js`):
  - 0 draw calls in 3 s at rest, on the landing and on a feature. The loop does stop.
  - 33 draw calls and 28,227 triangles for every rendered frame.
  - 11 textures created in the session. Framebuffers are bound at start-up only.
  - 896 KB on landing before the video. Model, occlusion map and environment 300 KB against a
    1.5 MB budget.
  The trace on a laptop and a phone stays a condition of shipping, as `CONCEPT.md` now says.
  It is not a condition of approval.

## Small things, not conditions

- The hero's hairline (y=752 at 1440x900) stays at full strength until the very end of the
  handoff and runs under the last row of the first opener's list (`crop-opener-rule.png`, upper
  half, at 0.9 of the move). Gone at rest. Let it leave with the hero copy.
- At the close the walkthrough starts again from zero, so "Your next extraction." sits beside a
  lock screen within a second (`cite/home-1440-close.png`). The film's own last frame, the full
  case list, is the right picture there. Hold the poster at the close.

## Passed again

- 60 of 60 arbitrary stops at rest and fully readable at 700 ms.
- Wheel notches, steady stream and flings both ways: 0 reversals, nothing backward. The 18 px
  nudge changes nothing.
- Seven cold deep links, including the new stop.
- No WebGL by parameter and by refused context (no 3D chunk fetched, stills match). Forced
  context loss.
- Keyboard order and focus on landing, feature, dialog and enlarged handset. Arrow keys with
  hash updates.
- Reduced motion at 1440 and 390. The walkthrough mounts paused and plays with controls in the
  enlarged handset.
- 390x844, 390x700: no overlaps.
- Clean console in every mode. CLS 0.0007. Routes 200.

## Measurements

| What | Value |
|---|---|
| Page height | 20,898 px at 1440x900, 16,718 at 1280x720, 19,597 at 390x844, 16,254 at 390x700 |
| Reduced motion | 19,982 px at 1440x900, 13,657 at 390x844 |
| Landing transfer before the video | 896 KB (JS 362, camera 359, poster and thumbnails 67, fonts 65, CSS 27) |
| Hero video | not requested until 4.5 s after load. 3.80 MB at 720 px |
| Feature clips | 11 files at 720x1566, 4.76 MB together |
| Scene | 33 draw calls, 28,227 triangles per frame, 0 draws at rest |
| Time to rest after stopping between plateaus | 400 to 710 ms here at 28 to 38 fps |
| Wall keys to tiles | 23 px at 1440, 18 px at 1280, 14 px at 390. One key row on desktop |
| LCP / CLS | poster at 184 ms (local), 0.0007 |

## What I ran

`stops.js` at 1440x900, 1280x720 and 390x844 (32 stops each), `final.js` for cited frames and
390x700, `transit.js`, `offsets.js` (60 offsets), `wheel.js`, `wobble.js`, `settle.js`, `load.js`,
`sweep.js` (the first nine seconds frame by frame), `freeze.js` and `freeze2.js` (page frozen
mid-sweep and mid-scroll), `gl.js` (GL call counts), `misc.js` (deep links, no WebGL, context
loss, keyboard, dialog, enlarge, rocker, hover), `reduced.js` and a reduced-motion video check,
`ffmpeg` samples of the owner's film and stills.

Not done: real GPU timing, touch momentum against the self-scroll on iOS, Safari.
