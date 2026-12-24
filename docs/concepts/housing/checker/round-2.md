# The Watch · checker · round 2

Verdict: **REVISE**. A large step. The scroll model no longer fights the hand, the handoff is one
move, the wall is a wall, the type and the handset are back to size, and four of the five round-1
blockers are closed. One is not, and the first two seconds of the page now show a new fault.

## What was judged

- Commit `96c7b6e`, the build serving on `localhost:3000` (`.next/BUILD_ID` 00:36 UTC). `/` runs the
  shared catalog: 23 features in 5 groups (4, 8, 5, 3, 3), 31 stops. `/prototype` is the same page,
  so everything was captured on `/`.
- The build did not change during the round. The working tree did: `git status` at 00:59 UTC shows
  uncommitted edits to `Showcase.tsx`, `CameraRig.tsx`, `scene.ts`, `watch.css` and `.gitignore`,
  and `public/showcase/camera/camera.glb` was rewritten at 00:57 (git reports it unmodified, so the
  bytes served were the committed ones). Nothing I captured is affected, but the tree was not
  frozen.
- All frame paths below are under `/tmp/claude-0/s/216177503795/scratchpad/checker/r2/`.

## Scores

| # | Dimension | R1 | R2 | Why |
|---|---|---|---|---|
| 1 | Lens reads as CCTV and looks real | 6 | 7 | Clean glass, proper emitters, a label, a shorter mount. The bevel clips to paper white and the face whites out at wide angles. |
| 2 | Lens-to-phone handoff | 6 | 7 | One scrubbed move, camera to handset as the IR comes up. The handset's own picture is a three-way blend, and the light is faint. |
| 3 | Tour choreography | 5 | 7 | Plateaus work: no reversal in any wheel test. The page takes a second or more to finish a move it was left in. |
| 4 | Typography and spacing | 6 | 7 | Headline 82 px, body 20 px, opener fixed. Wall labels are cut with ellipses and the 390x700 landing overlaps itself. |
| 5 | Flow and pacing at 23 | 6 | 7 | Openers, the label cell in the multi-view and the full wall pace it. Twelve slates are data, not design, and not held against it. |
| 6 | Craft | 4 | 6 | Close, footer, reduced motion, matrix tab stop, backgrounds all fixed. Listen is still invisible. Mobile matrix targets overlap. |
| 7 | Performance and robustness | 7 | 7 | Still robust. The landing now pulls every wall poster: 3.30 MB before the first scroll. |
| 8 | Distinctiveness | 7 | 8 | The opener and the wall are now clearly this concept's own. |

## Open blockers

1. **Listen is still not visible.** The control exists at 1232,18 (102x36) on desktop and 216,6
   (96x42) on mobile, takes focus and clicks, and cannot be seen: `misc/listen-d1440.png`,
   `misc/listen-m390.png`, `misc/notes-deeplink-m390.png`. Its z-index is 21, but it lives inside
   `.cal-stage`, which is its own stacking context (`isolation: isolate`), and the header is a
   sibling above that context. The z-index never competes with the header.
2. **The landing at 390x700 overlaps itself.** The handset covers the foot of the third headline
   line and the top of the paragraph: `cite/home-390x700-landing.png`. That height is what a
   phone shows with its browser bars up, which is how the page is first seen.
3. **The power-on sweep plays over the poster.** For about a second after the scene goes live the
   poster (facing front) and the canvas (mid sweep) are both on screen:
   `load-home-d1440/sweep-ghost.png`. In the same frame the camera's face is a flat white disc.

## Five demands

### 1. Finish the move at once, and own the tween

Frames: `off-home-d1440/o06-y1111.png`, `o16-y1741.png`, `o25-y2308.png`. Data:
`off-home-d1440/offsets.json`, `wheel-home-d1440/wheel.json`.

The plateau model passes everything I said I would throw at it. Fourteen 100 px notches: no
reversal, nothing backward. Steady stream, flings both ways, reversal mid-move: clean. An 18 px
nudge from rest changes nothing (`wobble`: picture 5.00 before, during and after). All 22
arbitrary offsets that fell on a plateau were at rest and fully readable.

What is left is time. Stop between two plateaus and the picture hangs on a half-drawn state, then
the page drifts to finish. Measured here (`settle.js`): the self-scroll starts 470 to 980 ms after
the hand stops, the scroll rests at 730 to 1,180 ms, the picture at 980 to 1,500 ms. In my stated
test (arbitrary offsets, 700 ms wait) 10 of 44 frames were still moving, three of them with the
copy column empty or half masked. Software rendering stretches these numbers, but the cause is in
the code, not the machine: the finish waits for the damped follow to converge before it starts
(about 350 ms from a 0.4 gap at full frame rate), then hands the motion to
`scrollBy({ behavior: 'smooth' })`, whose duration belongs to the browser.

Wanted: start the finish within 120 ms of the last input, whether or not the follow has
converged. Drive it with your own tween (about 300 ms, ease out, cancelled by any new input) so
it is the same in every browser. At rest within 500 ms on real hardware. The 700 ms test stands.

### 2. Make Listen visible, and finish mobile

Frames: `misc/listen-d1440.png`, `misc/notes-deeplink-m390.png`, `cite/home-390x700-landing.png`,
`misc/mobile-notes-matrix.png`, `rm-home-d1440/rm-01-group-request.png`.

- Blocker 1. Move the control out of the stage's stacking context, or put it in the header.
- Blocker 2. Size the handset from the height that is left at short mobile viewports. Test at
  390x664 as well as 700.
- The mobile matrix cells are 20 to 24 px wide but the groups are laid on top of each other.
  Measured left edges at 390: group 3 starts at 245, group 4 at 261, group 5 at 277, each cell
  20 px wide, so three groups share the same 80 px. Group 1 (30 to 110) sits under group 2 (36 to
  228). A tap there goes to whichever link is last in the DOM. On mobile show five group
  segments, each one target, and leave single channels to the wall.
- Reduced motion is now a designed page: one pinned handset that changes its still, short
  sections, the multi-view at openers, 19,154 px against 28,800. Two faults: jumping to a stop
  lands its kicker under the fixed header (`rm-01-group-request.png`, `rm-02-dashboard.png`;
  it needs a scroll margin), and on a phone the hero has no handset and the lower 45% of the
  first screen is empty (`rm-home-m390/rm-00-start.png`).

### 3. Fix the first two seconds and the camera's highlights

Frames: `load-home-d1440/sweep-ghost.png`, `cite/home-1440-wall-hover-tile.png`,
`misc/close-hover-demo.png`, `bench/close-night.png`.

- Blocker 3. The power-on sweep is the right idea. Start it only when the poster is gone: swap
  poster for canvas in the identical pose, then sweep.
- Whenever the camera turns wide (the sweep, a hovered wall tile at pan -57, a hovered key at
  the close) the front glass and lens go flat white, like a torch. Rotate or dim the environment
  for the glass so the face stays dark at every angle the page can reach.
- The bevel under the knurl is clipped to pure white in every frame and reads as white plastic.
  At close range the knurl is alternating black and white bars (`bench/close-night.png`). Bring
  both under the clip point and give the bevel a brushed gradient.
- The gasket is still the loudest orange on the landing. It is now clearly the camera's
  signature, so keep it, but in the tour the page carries the gasket, twelve emitters, a full
  halo round the handset, the kicker, the rule, the pressed key, the matrix, the readout, the
  plate dot and the index tick. The handset halo is the one to cut back
  (`home-d1440/02-dashboard.png`): it outshines the screen it surrounds.

### 4. Clean the handset's picture during the handoff

Frames: `tr-home-d1440/p0_50.png`, `tr-home-d1440/p0_60.png`, `tr-home-d1440/p28_50.png`.

The move itself is right now: the camera comes round to the handset while the emitters come up,
with no detour, and it holds at the opener. But the thing it turns to is a mess while it turns.
At the half-way point the handset shows the walkthrough, the first feature's slate and its
`CAPTURE TO COME` line all at once (`p0_50.png`). A moment later the slate text lies across the
multi-view tiles (`p0_60.png`). Go from the walkthrough straight to the multi-view.

The light pool is there and it moves with the pan (`p28_50.png` shows it clearly, under the
camera). In the handoff it reads as a general warmth beside the handset, not as light arriving.
Let the arrival do something: the tiles come up as the pool reaches the glass, in the order the
light crosses them.

### 5. No cut labels, and stop loading the wall on landing

Frames: `home-d1440/29-channels.png`, `home-m390/29-channels.png`, `cite/home-390-dialog.png`.
Data: `load-home-d1440/load.json`.

- The wall works: 23 tiles on one screen, group keys that filter, the camera on the hovered
  tile. But labels are cut: `CASES & LOCAT…`, `ENCRYPTED EXP…`, `DEVICES & USE…`,
  `SECURITY & PR…` at 1440, and 11 of 23 on a phone. A channel list that cannot print its
  channel names is not finished. Two lines, or a smaller size, never an ellipsis.
- At 1440 the sixth group key wraps to a second row that touches the first row of tiles, and the
  fourth key touches the bottom of the camera.
- The landing transfer rose from 2.65 MB to 3.30 MB. All eleven wall posters (746 KB, full
  603x1311 screens for 110 px tiles) are fetched before the first scroll, because the wall sits
  in the pinned stage and `loading="lazy"` sees it as on screen. With 23 captures that becomes
  about 1.5 MB. Use small thumbnails and hold them until the wall is two stops away.
- Still preloading 218 KB of fonts this page never uses (Inter, Nacelle, Share Tech Mono,
  JetBrains Mono from the root layout). Carried from round 1.

## Round-1 demands, checked

| Round-1 item | Status |
|---|---|
| Picture moves against the hand | **Fixed.** 0 reversals in all wheel tests. Timing remains (demand 1). |
| Mobile close 3 px wide | **Fixed.** `home-m390/30-try-dvren.png`. |
| Reduced-motion close clipped, hero without handset, 32 screens | **Fixed on desktop.** Mobile hero still has no handset. |
| Footer off screen at the close | **Fixed.** Footer at y=820 at 1440x900. |
| Listen under the header | **Not fixed.** Blocker 1. |
| Matrix targets and tab stops | **Desktop fixed** (24x44, one tab stop, arrow keys). **Mobile not** (overlapping groups). |
| Mobile wall half empty, clipped tabs | **Fixed.** |
| Handoff split over two stops, glance at an empty column | **Fixed.** |
| Wall shows one group | **Fixed.** 8x3 at 1440, 6 columns in the dialog, 4 on a phone. |
| Multi-view dead tiles | **Fixed.** Split by count, the spare cell carries the group name. |
| Emitters as bulbs, iris in the lens, tall mount, no details | **Fixed.** New faults in demand 3. |
| Handset and type too small | **Fixed.** Handset 311x650 at 1440 (72%), 249x520 at 1280, 218x456 at 390. Headline 82 px at 1440, 65.7 at 1280. Body 20.2 and 17 px. |
| Navy body background | **Fixed.** `#09090b`, `color-scheme: dark`. |
| Unused font preloads | **Open.** |
| Accent budget | **Open.** |

## Ledger from round 0

D1 met. D2 met. D3 mostly met (demand 4). D4 met. D5 met but for timing (demand 1). D6 met. D7
met but for labels and weight (demand 5). D8 mostly met (demand 2). D9 partly: fallbacks and
posters now match the live canvas, glare and accent budget open (demand 3). D10 met. D11 met on
desktop. D12 met: the sweep exists, its start is wrong (demand 3). D13 met on desktop.

## What is good now

- The opener at 1440 (`home-d1440/06-group-on-scene.png`): the camera on the handset, eight
  channels in a 3x3 with the ninth cell naming the group, the list in two columns. This is the
  frame to show the owner.
- The wall with the camera turned to it and the hovered channel on the handset.
- The scroll no longer argues. Notch by notch it either holds or commits.
- Slates for missing captures are honest and tidy.
- Reduced motion on desktop reads as a designed page.
- No-WebGL and context loss fall back to stills that match the live picture.

## Measurements

| What | Value |
|---|---|
| Page height, 23 features | 19,944 px at 1440x900 (22.2 screens), 15,955 at 1280x720, 18,703 at 390x844 |
| Reduced motion | 19,154 px at 1440x900, 13,225 at 390x844, one handset, no autoplay |
| Rig box | 576x576 at 1440, 461x461 at 1280, 195x195 at 390 |
| Handset | 311x650 at 1440x900, 249x520 at 1280x720, 218x456 at 390x844, 183x382 at 390x700 |
| Type at 1440 | hero 74.9, headline 82.1, body 20.2, kicker 13.5 px |
| Type at 1280 | hero 59.9, headline 65.7, body 17, kicker 12 px |
| Type at 390 | hero 30.8, headline 33.5, body 15.2, kicker 10.7 px |
| Landing transfer, no scroll | 3.30 MB: walkthrough 1.37 MB, wall and handset posters 746 KB, camera 500 KB (GLB 166, AO 174, HDR 66, posters 94), JS 361 KB, fonts 284 KB |
| LCP / CLS | poster at 196 ms (local), CLS 0.00001 |
| Wheel notches | 0 reversals, 0 backward, in notches, steady stream and flings |
| Stop-anywhere at 700 ms | 34 of 44 at rest. The 10 others were mid self-scroll |
| Time to rest after stopping between plateaus | picture at rest after 980 to 1,500 ms (software rendering, 12 to 36 fps) |
| Deep links | 6 of 6 land on the right picture |
| Console | no errors or warnings in any mode (SwiftShader `ReadPixels` notices aside) |
| Routes | `/demo`, `/beta`, `/roadmap`, `/privacy`, `/features` all 200 |

## What I ran

`stops.js` at three viewports (31 stops each), `transit.js`, `offsets.js` (44 offsets, 700 ms),
`wheel.js` (notches, steady stream, flings both ways, reversal), `wobble.js` (nudge), `settle.js`
(time to rest), `load.js`, `bench.js`, `misc.js` (deep links, no WebGL by parameter and by
refusing the context, forced context loss, keyboard, dialog, enlarge, rocker, hover),
`reduced.js` at 1440 and 390, `final.js` (cited frames, mobile at 844 and 700). Sheets are
`sheet-*.png`.

Not done: real GPU timing, touch momentum against the self-scroll on iOS, Safari.
