# The Watch · checker · round 6

Verdict: **REVISE**. Not approved. The round-5 blocker is fixed and the new footage is a clear gain.
Three layout faults hold it. One is new with the footage. Two are older, and I missed them.

## What was judged

- The production build of `a026077` on `localhost:3000` (`.next/BUILD_ID` 02:38 UTC). The head
  commit `9cb8260` recaptures only the preview. Tree clean and unchanged at 02:58.
- 18 of 23 features now play real-app clips at 720 px. Five show the slate.
- Frame paths are under `/tmp/claude-0/s/216177503795/scratchpad/checker/r6/`.

## Scores

| # | Dimension | R4 | R5 | R6 | Why it moved |
|---|---|---|---|---|---|
| 1 | Lens reads as CCTV and looks real | 9 | 9 | **9** | |
| 2 | Lens-to-phone handoff | 8 | 9 | **9** | |
| 3 | Tour choreography | 9 | 9 | **9** | |
| 4 | Typography and spacing | 8 | 9 | 8 | Headlines and paragraphs run under the handset on phone openers and on tablets in portrait. |
| 5 | Flow and pacing at 23 | 8 | 9 | **9** | |
| 6 | Craft | 8 | 9 | 7 | The three blockers below. |
| 7 | Performance and robustness | 8 | 9 | **9** | |
| 8 | Distinctiveness | 9 | 9 | **9** | |

My nines for dimensions 4 and 6 in round 5 were given without looking at the frames behind
blockers 2 and 3. Those faults were already there. The scores above are what the page earns
with them counted.

## Blockers

### 1. The third opener shows the previous clip above and below its multi-view

Frames: `home-d1440/16-group-report-export.png`, `home-m390/16-group-report-export.png`,
`sheet-g3.png` (round 5 and round 6 side by side), `sheet-film-34-44.png` (the owner's film at
35 and 36 s).

`Report and export` has five channels, so its multi-view is three columns by two rows and
fills only the middle two thirds of the screen. The layer behind it is transparent. In round 5
the feature before it was a slate, so the bands were black and it read as a letterbox. That
feature (`Autosave`) now has a clip, and its `Navigation` screen shows above the grid and its
`Notes / DVREN v1.0.0` footer below, at rest, on desktop and on phones. The owner's film holds
on it for two seconds.

Give the multi-view an opaque ground once its tiles are on (the slate hatch would do), or make
the grid fill the screen. Check every count from two to nine, not only the five in today's
catalog.

### 2. On phones, a two-line group title runs under the handset

Frames: `m390-group-setup-security.png`, `crop-m390-headlines.png`, `sheet-m390-openers.png`,
`sheet-mobile-opener-history.png`.

`Report and export` and `Setup and security` wrap to two lines at every phone width I tried,
and the second line is cut by the top of the handset: 18 px at 360x800, 22 at 375x812, 24 at
390x844, 27 at 414x896, 29 at 430x932. One-line titles are clear. At 390x700 the title fits on
one line and is clear.

This has been on the page since round 2 (`sheet-mobile-opener-history.png` shows rounds 2 to
6). I looked at `On scene` and `The request` on phones in every round and never at a two-line
title. The real footage makes it plainer, because the handset's top is now bright.

Lay the phone opener out for two title lines: shrink or inline the numeral, or start the
handset from the title's measured bottom.

### 3. Tablets in portrait: text under the handset on four kinds of stop

Frames: `sheet-t820.png` (820x1180), `sheet-tablet.png` (768x1024).

From about 600 to 1024 px wide in portrait the page uses the phone layout, with the handset
sized from the viewport height and the copy placed for a phone. Measured overlaps of visible
text with the handset:

| Viewport | Landing | Opener | Feature | Close |
|---|---|---|---|---|
| 600x960 | headline, paragraph | title | clean | paragraph, both keys |
| 768x1024 | headline, paragraph | title | paragraph | paragraph, both keys |
| 820x1180 | headline, paragraph | title | paragraph | paragraph, both keys |
| 1024x1366 | headline, paragraph, both keys | title | paragraph | paragraph, both keys |

At 820x1180 the Listen control also sits on the `C` of `Channels` in the header. 1024x768 and
1180x820 in landscape use the desktop layout and are clean.

I asked in round 0 what a tablet gets and never tested it. The three viewports in the brief
are 1440x900, 1280x720 and 390x844, and those are what I ran each round. An iPad in portrait
is still an ordinary way to open this page, and at that size the first and last screens have
copy lying across the phone.

Decide what this band gets. Either the desktop layout from a lower width, or the phone layout
with the handset sized from the space between the headline and the paragraph. Then test 600,
768, 820 and 1024 wide in portrait.

## Round-5 items, checked

- **Film.** Fixed. Twenty frames over the first two seconds all read `PAN +000° TILT 058°` with
  the camera at rest (`sheet-film-open.png`). Frames along the rest are sound
  (`sheet-film.png`), apart from blocker 1 at 35 s.
- **Clamp.** Fixed, and tested the hard way. I installed a fake clock in the middle of the
  sweep, which is what broke the round-5 film. Readings stayed between -18° and +10° pan and
  51° to 58° tilt, then settled (`clamp.js`, `clamp-after-clock.png`).
- **Hero rule.** Fixed. Gone from under the first opener's list at 0.7 and 0.75 of the move
  (`sheet-rule.png`).
- **Close.** Fixed. No video element at the close after 6.5 s. The poster holds
  (`check/close-6s.png`).

## The new footage

It is a real improvement. The tour now shows the product on 18 of 23 stops.

- Each stop has the active clip playing and the next one mounted paused with
  `preload="metadata"`. Slates have none. Checked on all 32 stops.
- Rocker second keys: `notes` shows `case-notes`, `reports` shows `time-calibration`, and
  `dashboard` changes the copy only, as described (`check/rocker-*.png`).
- Wall: 18 thumbnails and 5 slates, labels whole, hover puts the channel on the handset and
  turns the camera (`check/wall.png`, `check/wall-hover-ch05.png`).
- Every opener's multi-view is right except the five-channel one (`sheet-openers.png`).
- The second look reads well with real screens behind the ticks.
- 17.9 MB of video on disk across 19 files, all 720 px wide. Nothing beyond the active and next
  clip is fetched.

## Passed again

44 of 44 arbitrary stops at rest and fully readable at 700 ms. Wheel notches, steady stream and
flings: 0 reversals, nothing backward. No WebGL by parameter and by refused context. Reduced
motion at 1440 and 390. Console clean on every pass, including the full scroll at 1440x900 and
390x844 with the new footage.

## What I ran

`stops.js` at 1440x900 and 390x844 (32 stops each), `r6check.js` (hero rule, rocker second keys,
wall, close, dialog), `offsets.js`, `wheel.js`, `clamp.js`, `misc.js nowebgl`, `reduced.js` at
1440 and 390, `ffmpeg` samples of the film (first two seconds at 10 fps, the whole film every
2.6 s, 18 to 44 s closely), an opener probe at 360, 375, 390, 414 and 430 wide, and an overlap
probe at 600x960, 768x1024, 820x1180, 1024x1366, 1024x768 and 1180x820.

Not done: 1280x720 this round, real GPU timing, touch momentum on iOS, Safari.
