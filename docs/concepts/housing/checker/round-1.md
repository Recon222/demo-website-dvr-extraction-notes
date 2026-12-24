# The Watch · checker · round 1

Verdict: **REVISE**. The direction is right and the first pass answers most of round 0. It is not
close to approval: five states are broken outright and the scroll model fights the hand.

## What was judged

- The production build serving on `localhost:3000` (`.next/BUILD_ID` written 23:53 UTC, commit
  `e0ce0d4`). `/` at 11 features in 4 groups, `/prototype` at 24 in 5.
- The tree moved under the review. Commits `62be1de` and `e12d096` landed while I was capturing,
  and `public/showcase/camera/` (GLB, AO map, three posters) was rewritten at 00:06 to 00:08 UTC.
  The server reads `public/` from disk, so from then on I was looking at the old JavaScript with
  the new model and posters. Frames under `r1/home-*`, `r1/proto-*`, `r1/tr-home-*` and
  `r1/wheel-home-*` are the pure `e0ce0d4` state. Frames under `r1/off-home-*`, `r1/bench`,
  `r1/load-home-*`, `r1/misc`, `r1/rm-*`, `r1/cite` and `r1/wobble` are the mixed state. Where
  that matters I say so. Please freeze the tree, or serve a tagged build, for each later round.
- All paths below are under `/tmp/claude-0/s/216177503795/scratchpad/checker/`.

## Scores

| # | Dimension | Score | Why, in one line |
|---|---|---|---|
| 1 | Lens reads as CCTV and looks real | 6 | Reads as a dome camera by day. Lit, it drifts toward a ring light. Stylised, not real. |
| 2 | Lens-to-phone handoff | 6 | A real sequence now (IR up, multi-view, pick, relight). Split over two stops, and the link to the phone is faint. |
| 3 | Tour choreography | 5 | Line masks, counter roll and the pick are good. The settle pulls the picture against the hand. |
| 4 | Typography and spacing | 6 | Right family and tracking, a quarter to a third smaller than the Calibrator, some tight joins. |
| 5 | Flow and pacing at 24 | 6 | Openers pace it well. 24 identical feature frames, a wall that shows 4 of 24. |
| 6 | Craft | 4 | Mobile close broken, reduced-motion close clipped, footer off screen, Listen under the header, 2 px tap targets. |
| 7 | Performance and robustness | 7 | Lazy chunk, no 3D fetched without WebGL, context loss handled, CLS 0, clean console. Some waste. |
| 8 | Distinctiveness | 7 | The camera, the multi-view pick and the matrix are its own. The signature moment is not there yet. |

## Blockers

1. **Mobile close is broken.** The copy column is 3 px wide: one word per line, headline
   missing, keys squeezed. `r1/cite/home-390-close.png` (`.w-close .w-copy` rect 20,72 3x0).
2. **Reduced motion is not a complete experience.** The close is pushed off the left edge
   (`r1/rm-home-d1440/rm-17-try-dvren.png`). The hero has no handset at all
   (`rm-00-start.png`), which breaks fixed point 3 for these visitors. Openers are a left column
   beside an empty page (`rm-01-group-request.png`). At 24 features it is 32 full screens,
   28,800 px.
3. **The footer is off screen at the close on desktop.** `footer` computes to y = -51 at 1440x900
   (`r1/cite/home-1440-close.png`, measured in `r1/cite/d1440.json`). Privacy, Roadmap and Back
   to top cannot be seen at the end of the homepage.
4. **Listen is painted under the header.** At 1440 the control sits at 1232,18 and is fully
   hidden by the header band (`r1/cite/home-1440-feature-first.png`, top right is empty, yet
   the button is there and takes clicks). On mobile it peeks out half covered
   (`r1/home-m390/05-notes.png`). Narration has broken silently, which the brief forbids.
5. **The picture moves against the hand.** Detail in demand 1.

## Five demands

### 1. Make the scroll model agree with the hand

Frames: `r1/wobble/4-rest-at-0_46.png`, `r1/wobble/5-after-18px-nudge.png`,
`r1/wobble/6-900ms-later.png`. Data: `r1/wheel-home-d1440/wheel.json`, video
`r1/wheel-home-d1440/*.webm`.

Rest states are clean: 44 arbitrary offsets, 700 ms wait, every frame fully readable
(`r1/sheet-offsets-all.png`). Deep links and reloads are stateless. That part of D5 is done.

The cost is that the picture and the scroll position disagree at rest, and the page pays for it
on the next input:

- Resting 46% of the way to the next feature, an 18 px scroll empties the whole copy column
  (picture jumps from 5.00 to 5.46), and 900 ms later the copy comes back. Three frames above.
- Fourteen wheel notches of 100 px, 450 ms apart, all downward: the picture changed direction
  21 times and ran backward by up to 0.28 of a stop. Every notch is a lurch and a return. That
  is the ordinary mouse.
- Only the middle 32% of a feature's travel shows complete copy while moving
  (`--enter` and `--leave` each take 34%). A slow reader on a trackpad sees half-masked type
  two thirds of the time, and an empty column around the half-way point
  (`r1/tr-home-d1440/p2_50.png`).

Wanted: the picture never moves against the direction of the last input. Give each stop a
plateau of at least half its travel where the picture equals the stop without waiting for
idle, keep the transit between plateaus scrubbed, and when the page comes to rest inside a
transit, move the scroll position to the nearer plateau so the two agree. My test next round:
same-direction notches must never lower `--v` by more than 0.01, and an 18 px nudge from any
resting offset must not change which copy is shown.

### 2. Fix the broken states, then design the reduced-motion page

Frames: `r1/cite/home-390-close.png`, `r1/rm-home-d1440/rm-17-try-dvren.png`,
`r1/rm-home-d1440/rm-00-start.png`, `r1/cite/home-1440-close.png`,
`r1/home-m390/05-notes.png`, `r1/cite/home-390-wall.png`.

Blockers 1 to 4 first. Then:

- Mobile matrix cells outside the active group are 2 to 8 px wide links
  (`r1/cite/m.json`: `46x40 46x40 3x40 3x40 ... 8x40` at 11, `2x40` at 24). On desktop every
  cell is 13 px wide and each is its own tab stop: 11 tab stops per stop today, 24 tomorrow.
  Make the matrix one tab stop with arrow keys inside it, cells at least 24 px targets, and on
  mobile show groups, not cells.
- Mobile wall: half the screen is empty between the headline and the tabs, the tab row is cut
  off at the right edge, and the handset is gone. The Channels dialog on mobile has the same
  clipped tabs and no inner padding (`r1/cite/home-390-dialog.png`).
- Reduced motion (D13, still open): keep a pinned handset that swaps posters, put a handset
  with the walkthrough poster and a play control in the hero, give each opener the multi-view
  as a still, and stop spending one full screen per feature. `position: sticky` is not motion.
- `body` is `rgb(3,7,18)` under a `#09090b` page, so any checkerboard or overscroll shows a navy
  band (`r1/wheel-home-d1440/C-fling-down-12.png`). Set the root background and
  `color-scheme: dark`.

### 3. Give the handoff its moment

Frames: `r1/tr-home-d1440/p0_45.png`, `r1/tr-home-d1440/p1_30.png`,
`r1/home-d1440/02-cases-locations.png`.

What is there is coherent and in lane: IR comes up, the handset becomes the multi-view, a tile
is picked with an orange frame and grows to full screen, the handset keeps a warm rim on the
camera's side, the plate names the channel. The brackets and `LIVE` are gone. Good.

What is missing is the moment itself:

- From the hero to the first opener the camera never turns. It keeps facing the visitor and
  its LEDs fade up (`p0_45.png`: empty copy column, half-lit ring, camera still on me). The
  turn to the phone happens one stop later, after a glance at a column that is empty at that
  point (`p1_30.png`). The owner loved lens to phone. Here the lens finds the phone second.
- The relight is a 2 px orange rim and a faint glow on the floor. Nothing crosses the gap
  between the camera and the handset. Take the camera off the page and the phone looks the
  same to a casual eye.

Wanted: one beat, scrubbed, that people remember. The camera turns to the handset as the IR
comes up. The light it throws is visible on the way there: a soft pool that travels across the
ground with the pan and lands on the handset, with the handset's edge highlight following the
pan angle from then on (the ceiling index already follows `--pan`; do the same for the light).
Then the multi-view appears because the camera is on it. Drop the glance at the copy unless
the headline is already there to be read.

### 4. Make the wall a wall, and fill the multi-view

Frames: `r1/home-d1440/16-channels.png`, `r1/cite/proto-1440-wall.png`,
`r1/cite/home-1440-dialog.png`, `r1/proto-d1440/06-group-on-scene.png`.

- "Every channel." shows two channels (`16-channels.png`). At 24 it shows four
  (`proto-1440-wall.png`). The Channels dialog shows the same two tiles in a panel that is 60%
  empty (`home-1440-dialog.png`). Paging by group is authentic and I asked for paging, but a
  page must be a full screen of channels: 11 fits one 4x3 with one `No signal`. 24 is one 6x4
  or two pages of 12. The group tabs can stay as a filter.
- The handset multi-view only knows square grids. Six channels sit in a 3x3 with the bottom
  third dead (`06-group-on-scene.png`). Two channels sit in a 2x2 with the bottom half dead
  (`r1/home-d1440/01-group-request.png`). Choose the split by count: 1x2, 2x2, 2x3, 3x3. One
  `No signal` tile is a nice touch. Three is a hole.
- Hovering a tile turns the camera to it and puts that channel on the handset
  (`r1/cite/home-1440-wall-hover-tile.png`). Keep that. It is the best thing on the wall.

### 5. The camera, the handset and the type are each one size too timid

Frames: `r1/bench/close-night.png`, `r1/sheet-bench.png`,
`r1/home-d1280/02-cases-locations.png`, `r1/cite/home-390x700-feature-first.png`.

Camera (mixed-state frames, so check after a rebuild):

- Lit, each emitter is a warm bulb with a halo, and the ring around the lens glows. With the
  tall cylindrical mount it reads as a downlight or a ring light. IR emitters are small and
  dim. The brief says restrained bloom. Halve the cores, cut the halos, keep the face dark.
- The chrome bevel under the knurl shows flat facets in its highlight (`close-night.png`).
- The centre of the lens is a starburst that reads as iris blades. An M12 board lens has no
  iris, and iris blades belong to `concept/glass`. Use clean stacked-glass reflections.
- The orange gasket is now the loudest thing on the landing frame, next to an orange key, an
  orange kicker, an orange index tick and an orange status dot. Round 0 asked for an accent
  budget. It is still owed.
- Nothing small and true: no screws, no cable, no label, no seam. Three such details at the
  opener's scale would do more for "real" than any shader.

Handset and type:

- The handset fell from 355x740 in the Calibrator to 279x582 at 1440x900 (65% of the height)
  and 223x466 at 1280x720. On a phone it is 172 px wide, and 143 px at 390x700, with about
  150 px of empty height around it (`r1/home-m390/05-notes.png`). The product is the clip.
  Give it at least 72% of the viewport height on desktop and 56vw on mobile.
- Feature headline 62 px against the Calibrator's 83 at 1440, and 49.5 against 74 at 1280.
  Body copy is 15.2 px at 1280x720. Kicker 11 px. The left column has the room: at 1440 the
  copy block ends at y=665 and the matrix starts at y=819.
- Opener: the outlined numeral with a slashed zero reads as "Ø1". The paragraph sits 13 px
  above the first rule of the list while list rows are 38 px apart.

## Round-0 ledger

| ID | Demand | Status after round 1 |
|---|---|---|
| D1 | Camera size, layout, hero-scale beat | **Met.** Ball about 280 px on landing, 330 px on openers, 235 px on features at 1440x900. Paid for with the handset (demand 5). |
| D2 | Pose sheet, face visible, computed aim | **Met.** Three-quarter turns with depth, ring visible at rest everywhere, aim from live rects, corner camera on mobile. |
| D3 | Handoff with a lasting consequence | **Partly.** Relight, plate and pick exist. The moment is weak and split (demand 3). |
| D4 | Motion budget, tiers, register, fast scroll | **Mostly.** Three tiers, no HUD marks, surfing hides body and rocker, flings land clean. Ordinary features are 24 identical frames. |
| D5 | Scroll state model | **Partly.** Rest readable, stateless, reversal retargets. The settle fights the hand (demand 1). |
| D6 | Opener as multi-view select | **Met.** Residue: dead tiles (demand 4). |
| D7 | Wall at 24 and 11 | **Partly.** Paged, touch and focus defined, no extra videos, no `LIVE`. Never shows more than one group (demand 4). |
| D8 | Mobile | **Partly.** A designed layout. Close broken, wall half empty, 2 px targets, small handset. |
| D9 | Glass, AO, poster, fallback, colourway, accent | **Partly.** Fallbacks work and match state. Poster and canvas differ in the mixed state (knurl ring bright in the poster, dark live): recheck. Accent budget open. |
| D10 | Machined materiality, type table | **Partly.** The ceiling pan scale with a moving index is exactly right. Type is smaller than the base. |
| D11 | Progress control in lane | **Met in kind.** The matrix replaces the rail. Targets and tab stops fail (demand 2). |
| D12 | Servo honesty, boot sweep, close behaviour | **Partly.** Close aims at the hovered key (good). No boot beat. |
| D13 | Reduced motion at 24 | **Open.** And now broken at the close. |

New this round: N1 footer off screen. N2 Listen under the header. N3 navy body background.
N4 218 KB of fonts preloaded that this page never uses (Inter, Nacelle, Share Tech Mono,
JetBrains Mono from the root layout). N5 posters shipped with the dev indicator baked in at
`e0ce0d4` (`r1/home-d1440/00a-landing-early.png`, white disc at 558,634): fixed in `e12d096`
during the round, confirmed gone in `r1/load-home-d1440/t5000.png`.

## What earned its place

- The opener: multi-view on the handset, one tile framed in orange, grows to full screen while
  the camera comes round (`r1/sheet-tr-pick.png`). This is the concept working.
- The ceiling as a pan scale with an index that follows the camera.
- Camera on the hovered key at the close, and on the hovered tile on the wall.
- Stateless everything: six cold deep links all land on the right picture.
- No-WebGL does not fetch the 3D chunk at all. Context loss swaps to the matching still.
- Keyboard: sane order, visible focus, arrows step stops and update the hash, dialog returns
  focus to its opener.

## Measurements

| What | Value |
|---|---|
| Page height, 11 features | 12,294 px at 1440x900 (13.7 screens), 9,835 at 1280x720, 11,529 at 390x844 |
| Page height, 24 features | 20,502 px at 1440x900 (22.8 screens), 19,226 at 390x844 |
| Travel per stop | feature 62% of the viewport, opener and last-of-group 80 to 88% |
| Rig box | 594x594 at 1440, 475x475 at 1280, 195x195 at 390 |
| Handset | 279x582 at 1440x900, 223x466 at 1280x720, 172x359 at 390x844, 143x298 at 390x700 |
| Type at 1440 | hero 65.5, headline 61.9, body 19.0, kicker 13.0 px |
| Type at 1280 | headline 49.5, body 15.2, kicker 11 px |
| Landing transfer, no scroll | 2.65 MB: walkthrough 1.37 MB, JS 355 KB, fonts 284 KB, camera model, AO and HDR 381 KB, posters 103 KB |
| LCP / CLS on landing | poster at 124 ms (local), CLS 0.0004 |
| Long tasks on load | 378 ms and 1,046 ms under SwiftShader when the scene starts. Means little here. Measure on real hardware. |
| Stop-anywhere | 44 of 44 readable at 700 ms |
| Wheel notches | 21 direction reversals of the picture in 14 same-direction notches, up to 0.28 stops backward |
| Console | no errors or warnings on load, through the scroll, in reduced motion or without WebGL (SwiftShader `ReadPixels` notices from my screenshots aside) |
| Routes | `/demo`, `/beta`, `/roadmap`, `/privacy`, `/features` all 200 |

## What I ran

`stops.js` (every stop at rest, three viewports, both routes), `transit.js` (held mid-transition
frames), `offsets.js` (stop-anywhere), `wheel.js` (notches, steady stream, flings both ways,
reversal), `wobble.js`, `load.js`, `bench.js`, `misc.js` (deep links, no WebGL by parameter and
by refusing the context, forced context loss, keyboard, dialog, enlarge, rocker, hover),
`reduced.js`, `final.js` (recapture of cited frames, mobile at 844 and 700). Contact sheets are
`r1/sheet-*.png`.

Not done: frame-rate or GPU timing (software rendering), real touch momentum, Safari.
