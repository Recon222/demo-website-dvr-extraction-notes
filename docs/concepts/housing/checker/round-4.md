# The Watch · checker · round 4

Verdict: **REVISE**, and close. No blocker is open. Three dimensions are at nine. The other five are
at eight, each short by something small and named below.

## What was judged

- The production build of `90328df` on `localhost:3000` (`.next/BUILD_ID` 01:37 UTC). The head
  commit `50a9cfd` adds only the preview folder. Tree clean and unchanged at 02:01.
- Frame paths are under `/tmp/claude-0/s/216177503795/scratchpad/checker/r4/`.

## Scores

| # | Dimension | R1 | R2 | R3 | R4 | Exact shortfall to 9 |
|---|---|---|---|---|---|---|
| 1 | Lens reads as CCTV and looks real | 6 | 7 | 8 | **9** | None. |
| 2 | Lens-to-phone handoff | 6 | 7 | 8 | 8 | The multi-view arrives as one dissolve over the walkthrough, and the landing's first five seconds put a lock screen and an empty list on the handset. Demands 3 and 4. |
| 3 | Tour choreography | 5 | 7 | 8 | **9** | None. |
| 4 | Typography and spacing | 6 | 7 | 8 | 8 | Two joins: the wall keys sit on the tiles with no gap and wrap at 1440, and the landing kicker sits on the index rule. Demand 1. |
| 5 | Flow and pacing at 23 | 6 | 7 | 8 | 8 | The eight-channel group is eight identical frames in a row. One change of frame inside a long group. |
| 6 | Craft | 4 | 6 | 7 | 8 | The wall keys again, and a readout that says 000° while the camera sweeps. Demands 1 and 2. |
| 7 | Performance and robustness | 7 | 7 | 8 | 8 | The eleven clips are still 1080 px wide, the hero video is fetched whole on landing, and there is no number from real hardware. Demand 5. |
| 8 | Distinctiveness | 7 | 8 | 8 | **9** | None. |

## Your five points, checked

1. **Craft.**
   - 390x700 close: fixed. No text over the handset at 390x700 or at 390x664
     (`cite/home-390x700-close.png`, `sheet-m664.png`, and an overlap probe that returned none on
     landing, opener, feature, wall and close).
   - Headline slivers: fixed. The column is clean from 0.5 of the move on (`crop-slivers.png`).
   - Reduced-motion deep links: fixed, and a correction from me. `/#notes`,
     `/#group-on-scene`, `/#channels` and the arrow keys all land the section at the header's
     bottom edge with the kicker 63 px below it (`sheet-rm-deeplinks.png`). My frames for this
     in rounds 2 and 3 came from scrolling straight to the section's top, which is not how a
     visitor arrives. Real links were what mattered and they are right.
   - Mobile reduced-motion hero keeps the handset: fixed (`rm-home-m390/rm-00-start.png`).
   - Wall keys and tiles: **not fixed.** Measured at 1440x900: keys end at y=462 and the tiles
     start at y=462. At 1280x720: 373 and 373. Zero gap at both, and at 1440 the sixth key still
     wraps alone to a second row (`cite/home-1440-wall.png`).
2. **Camera.** Speckle gone, the ball and bezel are the body colour, the glass holds black
   through the sweep and at pan -57 (`sheet-sweep.png`), and the band seam and the printed mark
   read. I rebuilt the line-up from page frames as promised (`sheet-lineup.png`). At 200 px I
   cannot pick the white renders out from the Amcrest, TP-Link, SCW and Annke units beside
   them. Nine.
3. **Plate.** Fixed. No plate at 0.5 of the move, and it comes up with the tiles
   (`tr-home-d1440/p0_50.png`, `p0_65.png`).
   The walkthrough edit: **accepted.** `ffmpeg` frames at 0, 0.5 and 1 s are the populated case
   list, which is also the poster, so the poster does equal the first frame and the loop is
   seamless (`sheet-walkthrough-open.png`). That answers what I asked for. What remains is
   yours to solve without touching the edit, in demand 3.
4. **Walkthrough weight.** 720x1566, 3.80 MB, confirmed.
5. **Grid and readout.** Letters gone. `PAN`, `TILT`, `IR` update with the scroll, the pointer
   and the hovered key (I read +007° and -007° with the pointer, -056° on a hovered key, `IR ON`
   in the tour). This is the technical lane's signature and it is the right one.

## Finish: white

White reads as CCTV fastest on this page, by a clear margin (`sheet-finish.png`,
`sheet-finish-390.png`).

- On `#09090b` the white housing shows its whole silhouette: band, slanted shroud, ball, black
  face. That silhouette is the read. The black finish keeps only a rim of the shroud and the
  face. At feature size it is a dark ball with red dots.
- 31 of the 40 reference images are white. It is what a turret looks like to the people this
  page is for.
- The black finish is a credible product (`sheet-cams.png`, it sits well beside the black Dahua
  and Lorex), and it is calmer next to the headline. Keep it behind the parameter. Do not ship
  it as the default.

## Five demands

### 1. Give the wall keys air

Frame: `cite/home-1440-wall.png`.

Third round for this one. Put one spacing step between the key row and the tile grid at every
size, and stop the sixth key wrapping alone at 1440: let the row use the full stage width, or
shorten the labels (`Setup and security` is the one that breaks). While there, the landing
kicker still sits about 10 px on the first rule of the group index
(`home-d1440/00b-landing-settled.png`). These two joins are the whole gap on dimension 4 and
half of it on 6.

### 2. Let the readout report the sweep

Frames: `sheet-sweep.png` (frames 2 and 3).

For the first three to four seconds the camera visibly swings through its power-on sweep and
the readout holds `PAN +000° TILT 058°`. Fourteen samples over five seconds, all the same.
It follows the pointer and the scroll, so it is reading the pose the page asks for, not the
pose on screen. This audience reads instruments for a living. Drive the text and the index
tick from the pose that is rendered.

### 3. Hold the poster through the sweep

Frames: `home-d1440/00b-landing-settled.png`, `preview/01-landing-1440x900.png`,
`preview/07-landing-black-finish-1440x900.png`, `sheet-walkthrough-open.png`.

The edit stays. But one second after it starts, the handset is a lock screen, then an empty
list until about the sixth second. Every landing still I took at four seconds shows one or the
other, and so do the owner's own preview stills: `01-landing` and `07-landing-black-finish`
both show "No cases yet", and `06-close` shows the lock.

Start playback when the power-on sweep has finished, not on load. The populated poster then
holds for the three to four seconds a visitor spends on the first screen, the camera's first
act gets the stage to itself, and the phone starts as if the camera had found it. Then retake
preview stills 01, 06 and 07 on the poster frame. For the orchestrator, since the edit is
shared: holding the opening still for three seconds in the file would fix all three concepts
at once.

### 4. Bring the multi-view up tile by tile

Frame: `tr-home-d1440/p0_65.png`.

The last fifth of the handoff is a full-screen dissolve: the walkthrough's form under four
tiles, both readable, neither clean. Everything else in this move is physical (the turn, the
emitters, the rim on the handset, the readout). Let the tiles switch on one after another as
the camera's pan passes through its last ten degrees, each one opaque from the moment it
appears. It is the one change that would make the handoff a nine.

### 5. Finish the weight

Data: `load-home-d1440/load.json`, `ls public/showcase/screens`.

- The eleven feature clips are still 1080x2348 and total 13.2 MB. The same 720 px encode that
  took the walkthrough from 7.58 to 3.80 MB applies.
- The hero video is fetched in full on landing: 3.15 MB arrived in 6.5 s. If playback waits
  for the sweep (demand 3), it can wait for the fetch as well.
- Landing without the video is 895 KB. LCP is the poster at 204 ms locally. CLS 0.0007.
- Long tasks at scene start are still only measured under software rendering (359 and 1,022
  ms). One trace on real hardware, written into `CONCEPT.md`, closes this dimension.

For dimension 5, not one of the five: `On scene` runs eight features with nothing changing but
the words and the screen. Bring the multi-view back for a beat at its midpoint with the watched
tiles marked, or split the group.

## The preview, seen as the owner will see it

- Stills 02, 03, 05: strong. The opener is the frame that sells the concept.
- Stills 01, 07 and 06: the handset shows an empty list or a lock screen (demand 3).
- Still 04 and the film: 9 of the 24 film frames I sampled (`sheet-film.png`) show a black
  slate reading "capture to come". That is the catalog's state, not the design, but the owner
  will see a tour that is half empty phones. Say so beside the film, or cut the film on
  features that have clips.
- The film steps from stop to stop. It shows states well and motion hardly at all. The handoff
  and the pick are this concept's best ten seconds and they deserve to be seen scrubbed slowly.

## Passed again

44 of 44 arbitrary stops at rest and fully readable at 700 ms. Wheel notches, steady stream and
flings both ways with no reversal and nothing backward. The 18 px nudge. Six cold deep links.
No WebGL by parameter and by refused context (no 3D chunk fetched, stills match). Forced context
loss. Keyboard order and focus on landing, feature, dialog and enlarged handset. Arrow keys with
hash updates. Reduced motion at 1440 and 390. Clean console in every mode. Routes 200.

## Measurements

| What | Value |
|---|---|
| Page height | 19,944 px at 1440x900, 15,955 at 1280x720, 18,703 at 390x844, 15,512 at 390x700 |
| Handset | 311x650 at 1440, 249x520 at 1280, 218x456 at 390x844, 194x404 at 390x700, 176x368 at 390x664 |
| Landing transfer without video | 895 KB (JS 361, camera 359, poster and thumbnails 67, fonts 65, CSS 27) |
| Hero video | 720x1566, 87 s, 3.80 MB. 3.15 MB received in 6.5 s |
| Feature clips | 11 files, 1080x2348, 13.2 MB together |
| Time to rest after stopping between plateaus | 440 to 760 ms here at 26 to 38 fps |
| Readout | 13.5 px mono at 522,92. Follows scroll, pointer and hovered keys. Static during the sweep |
| Wall keys to tiles | 0 px at 1440x900 and 1280x720. Two key rows at 1440 |

## What I ran

`stops.js` at 1440x900, 1280x720, 390x844. `final.js` for cited frames and 390x700. A 390x664 pass
with an overlap probe. `transit.js`, `offsets.js`, `wheel.js`, `wobble.js`, `settle.js`, `load.js`,
`misc.js` (deep links, no WebGL, context loss, keyboard, dialog, enlarge, rocker, hover),
`reduced.js` plus real deep links and arrow keys in reduced motion, `pagecam.js` (page-frame
camera crops in both finishes for the line-up), `ffmpeg` samples of the walkthrough's opening
and of the owner's film.

Not done: real GPU timing, touch momentum against the self-scroll on iOS, Safari.
