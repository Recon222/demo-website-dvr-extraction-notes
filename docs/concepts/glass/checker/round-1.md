# The Varifocal · checker round 1 (first pass)

Build under review: `concept/glass` @ `9131727` plus uncommitted `varifocal.css`, served at
`http://localhost:3300/` (11 features, 4 groups) and `/prototype?features=24` (24, 5 groups).
Filed as it stood. The owner has since replaced the hero object (bare lens out, dome camera in),
so section 9 looks ahead at that plan and I spend no words on polishing the bare lens.

All frames are in `/tmp/claude-0/s/085726361098/scratchpad/checker/r1/`. Paths below are relative
to that folder.

## 1. Verdict

**REVISE.**

| 1 Lens reads CCTV, looks real | 2 Handoff | 3 Tour choreography | 4 Type and spacing | 5 Flow at 24 | 6 Craft | 7 Performance | 8 Distinctiveness |
|---|---|---|---|---|---|---|---|
| 4 | 6 | 6 | 6 | 6 | 5 | 6 | 6 |

The first pass did most of what round 0 asked, and did the hard part (a coherent through-the-lens
handoff with a real signature frame) properly. It is not close to a 9 on anything yet. The
handoff has a broken stretch inside the glass and an empty stretch after it, the tour is one
layout 24 times with a small ring in the corner, the close and the page end collide with
themselves, and the phone on a phone is 183 px wide with no way to enlarge it.

## 2. What I looked at

- Playwright, Chromium with SwiftShader. Waited 8 s after load and 4 s after each scroll. Where
  a frame was still mid-transition after 4 s I treated that as this container's software
  rendering, not as the design, and I measured the true copy timing with WebGL switched off.
- 1440x900: landing, 20 handoff positions, all 17 stops, 5 between-stop positions, 6 reverse
  handoff positions, page end (`d1440/`). The 24-feature page, all 31 stops (`d1440-24/`).
- 1280x720: landing, 10 handoff positions, all stops, page end (`d1280/`).
- 390x844 at DPR 2 with touch: same set (`m390/`), plus six stops of the 24 page (`m390-24/`).
- Also 1920x1080, 1024x768, 820x1180, 844x390 (`d1920/`, `t1024/`, `t820/`, `land844/`).
- Reduced motion at 1440x900, full page (`rm-1440/`). No WebGL at 1440x900 (`nowebgl-1440/`).
- Menu, arrow keys, tab order, ring hit targets, real wheel input, Listen, deep links
  (`interact/`, `deep-notes/`, `deep-group/`). The bare lens from 12 angles (`lab/`).

## 3. What landed (keep all of this through the object change)

- **The blocking.** The lens stays aimed at the phone and the viewer moves. No pan. D1 is met.
- **The inverted miniature.** `d1440/h-035.png` is a frame nobody else has: the phone small and
  upside down in the rear element, correctly rotated 180 degrees, live video.
- **The diamond iris.** Modelled as two blades. `lab/lab-rear-iris.png`.
- **The engraved focus-ring index.** `d1440/s-11-map.png`. A real object that turns, with group
  rows in orange and lens units second to plain names. Not a rail.
- **Triggered copy, no snap.** Measured with WebGL off (`nowebgl-1440/report.json`): the old copy
  is gone within 200 ms, new lines stagger in from about 300 ms, everything is whole by about
  900 ms. Type is never left half way.
- **Budget.** Last stop at 16,200 px on the 24 page at 900 px tall: 18.0 viewports. First feature
  at 1,350 px: 1.5 viewports. Beta action is always in the header.
- **Group openers keep the phone visible** and list their features. Grouped header menu
  (`interact/b-menu.png`). True captions (`FULL WALKTHROUGH`, `CLIP 08 / CASE MAP`).
- **Fallbacks exist and work.** No WebGL: poster on landing and close, plain list for the ring,
  no console output. Reduced motion: static page, no canvas, videos paused with controls.
- **Mobile was designed**, not shrunk. `m390/00-landing.png`, `m390-sheet` frames.
- Deep links land in the right state on first paint (`deep-notes/00a-early.png`).
- Poster is the LCP element at 224 ms locally, layout shift 0.0007.

## 4. Dimension 1: the object (score 4)

The owner's ruling: "That lens just looks like another camera lens." That settles it, and it
shows where my round-0 call was wrong. I endorsed the bare varifocal and wrote the glance test
for an installer. The right test is a layperson's glance. I will use that from now on.

For the record, two things about the first pass that carry over to any object:

- The model is good on the bench (`lab/lab-side.png`: thread, pod, plug, both thumbscrews,
  rings). The **landing frame crops the best of it away**: `d1440/00-landing.png` shows one
  thumbscrew and a black tube. The pod is cut by the bottom edge and the plug is out of frame.
  Round 0 asked for two of three tells in every rest pose. Whatever the new object's tells are,
  the landing crop must keep them.
- Front glass reflections form a neat square of four softboxes (`lab/lab-front.png`). It reads as
  a square aperture. Break the symmetry: one long key strip and one small kicker.

## 5. Dimension 2: the handoff (score 6)

It is a real idea and it runs both ways. It is not finished.

1. **A hard horizontal seam crosses the frame while the viewer is inside the lens.**
   `d1440/h-055.png`: the grey interior is split at y = 460, lighter below, darker above, edge to
   edge. Same seam in `h-050.png` and inside the diamond in `h-060.png`. It reads as a broken
   render.
2. **The interior is flat grey.** `h-055.png`: washed baffles, no black, no glint. This is the
   one moment the visitor is inside the glass and it is the least beautiful frame on the page.
3. **The iris reads as a mask, not as metal.** `h-060.png`: two flat grey fields and a white
   hairline that runs across the header and strikes through "Live demo". No blade thickness, no
   overlap shadow, no surface.
4. **The miniature is a sticker.** `h-035.png`, `h-050.png`: a hard-edged flat rectangle inside
   round glass. It needs to live in the element: curved edges, falloff toward the rim, a little
   distortion. And as it swells it stays sharp at low opacity, so `h-055.png` shows legible
   upside-down notes text ghosted across the iris blades. It should melt out of focus, not fade.
5. **Dead frames.** From 70% to 82% of the handoff there is nothing on stage but the phone.
   `h-075.png`, `h-080.png`, and I reached the same state with real wheel input and stopped
   there: `interact/d-wheel-720.png`. The lens has gone, the ring arrives at 80%, the copy at
   82%. Overlap them: start the ring by 60% and trigger the opener by 70%.
6. **Tour chrome arrives while the viewer is still inside the lens.** `h-060.png` already shows
   the count, the step keys, "Next part" and the clip caption, with the caption sitting on the
   diamond's edge. `h-020.png` to `h-055.png` leave "FULL WALKTHROUGH" floating on the lens body.
   Captions and chrome belong to rest states.
7. **Two stray orange dashes** sit at the lower left from 60% to 90%: the index marks of the DOM
   list with nothing between them. `h-060.png`, `interact/d-wheel-720.png`, and on mobile
   `m390/h-080.png`.
8. **Not quite a pure function of scroll.** Same offset, different frame by direction:
   `d1440/h-060.png` (diamond iris) against `d1440/r-060.png` (no iris, bright streaks). From the
   code: the lens model applies iris, ring and reflection-fade state in its own frame callback,
   which runs before the stage writes the new values, and the canvas draws one frame per scroll
   event. So the lens parts rest one event behind. Invisible while scrolling, wrong after any
   jump (menu, ring link, arrow key to a non-adjacent stop, deep link, scrollbar).
9. The stand-in walkthrough spends several seconds on the Time Offset screen with
   `16:04:43 / 16:02:43` (`h-010.png`) and `00:02:00` (`z-bottom.png`). The final clip is another
   session's job, but fixed point 5 and the owner's "will not show those times" are about exactly
   this. Leave the time-calibration sample out of the stand-in.

## 6. Dimensions 3, 4 and 5: the tour, the type, the flow (scores 6, 6, 6)

**Tour.**

- **Only the words change.** Settled feature frame: `interact/e-listen.png`. Copy left, phone
  right, ring in the corner. Step to the next one and the phone crossfades and a 290 px piece of
  ring turns a notch. Nothing optical happens to the picture the visitor is looking at. The
  focus verb should touch the phone: a short rack on the screen (soft to sharp, 1% breathing)
  timed with the ring, so the eye connects the ring to the picture.
- **The ring is the best object in the tour and it is 20% of the width, cut by the left edge.**
  `d1440/s-11-map.png`. The middle third of the frame (x 670 to 1010) is empty for 24 stops.
  Give the ring more of the stage.
- **Clicking the ring selects the wrong feature below the index.** The DOM rows are 34 px apart
  in a straight column; the engraved rows are foreshortened round a cylinder. At 1440x900 on stop
  04, a click on the engraved "05 TIME OFFSET" (y = 851) lands on "06 Media capture", and a click
  on the engraved "06 MEDIA CAPTURE" (y = 893) lands on "The report". Above the index the rows
  line up. The focus outline shows it: `interact/c-focus.png`, focus is on 06 and the outline
  strikes through 05.
- **The same label four times.** `s-11-map.png`: "08 / CASE MAP" in the kicker, on the ring, in
  the count and in the clip caption. Cut it to two. The caption under the phone can say something
  the kicker does not.
- About 250 ms with no copy at all between two features (measured). Fine at walking pace. Watch
  it at 23 features: a visitor rolling through sees more blank than type.

**Type and spacing.**

- **1920x1080: the hero headline wraps to four lines with "DVR" alone on line one.**
  `d1920/00-landing.png`. The size scales up, the column stops at 640 px.
- Mono under 10 px: the clip caption is 9.8 px at 1280x720 and 9.95 px at 390; the ring's list
  text is 9.6 and 9.7 px. The floor in your own table is 11.
- The scale itself is good: 76 / 79 / 20 / 13 at 1440 holds together and the kicker, rule and
  right-hand "ON SITE / 1 OF 4" is a tidy system (`nowebgl-1440/s-05-notes.png`).
- Small things: "Join  the beta" in the header has a double gap at every desktop size; the menu
  sets "01/THE REQUEST" without the spaces used everywhere else; the no-WebGL list clips
  "CASES & LOCATIONS" to "LOCATION:" (`nowebgl-1440/s-05-notes.png`).

**Flow at 24.**

- The numbers pass (section 3). The experience is 24 identical stops with an opener every five
  (`d1440-24/` any six in a row). State what varies besides the words.
- The real catalog has a group of 8. The opener list is one row per feature, 32 px each at
  1280x720, and four rows already end 28 px above the ring (`d1280/s-04-group-on-site.png`: list
  ends at y = 512, ring starts near 540). Eight rows end near y = 640, through the ring and into
  the step keys. Design the opener for 8 now.
- "Next part" does not exist on mobile. The only way to skip a group there is the header menu.

## 7. Dimension 6: craft (score 5)

1. **Page end: the fixed header lands on top of the closing keys.** `d1440/z-bottom.png`: the
   logo over "Try the demo", the nav over "Join the beta", "Listen" over the phone. Same at 1280
   (`d1280/z-bottom.png`). This is the last thing a visitor sees.
2. **The close collides with itself.** `d1440/s-16-try-dvren.png`: the lens's name ring runs into
   "…join the beta to use" and the primary key sits on the lens rim. Worse at 1280
   (`d1280/s-16-try-dvren.png`), 1024 (`t1024/s-16-try-dvren.png`) and 1920. Round 0's text-safe
   zone applies to the close as much as the landing.
3. **On portrait screens the close does not show the face.** `m390/s-16-try-dvren.png` and
   `t820/s-16-try-dvren.png`: a sliver of rim and a cable at the left edge. The payoff frame is
   desktop only.
4. **1024x768 landing: the lens covers the phone's lower-left corner** and nearly touches the
   keys. `t1024/00-landing.png`.
5. **Mobile: "Privacy policy" prints across the ring.** `m390/s-15-on-device.png`.
6. **The phone on a phone is 183 x 389 px and the enlarge mode was dropped.** App text renders
   near 7 px. Round 0 (D9) asked for legible or enlargeable. It is neither. On mobile the clip is
   the product; this needs an answer, not a deletion.
7. Step keys are 38 x 34 px, side by side with a 3 px gap, on touch. Under 44.
8. Reduced motion landing: the lens still ends in a straight cut at y = 835 with page below it,
   and its front touches the phone. `rm-1440/00-landing.png`.
9. Every arrow-key step pushes a history entry. Twenty-four steps, twenty-four Backs to leave.
   Replace, do not push.
10. Deep-link entry swaps a small plain list for the 3D ring a moment after load
    (`deep-notes/00a-early.png` against `00-landing.png`). A ring poster would remove the pop.
11. Landscape phone (844x390) gets the static page with no lens in the first viewport. Low
    priority, but look at it once.
12. The step keys show up and down arrows; the keyboard shortcuts are left and right.

Not delivered yet: the scroll-capture MP4 in `preview/`, the asset numbers and known gaps in
`CONCEPT.md` (both still placeholders), composition wireframes (superseded by the build).

## 8. Dimension 7: performance and robustness (score 6)

Measured here. Frame rates and long tasks are meaningless in this container and are not reported.

| Fact | Value |
|---|---|
| Transferred by 8 s after load, 1440x900 | 2,034 KB in 43 requests |
| Largest | walkthrough.mp4 697 KB, lens.glb 258 KB, two JS chunks 100 and 86 KB |
| Transferred after the full scroll | 2,535 KB in 65 requests |
| Lens alone (`/lens-lab`) | 31 draw calls, 111,759 triangles, 48 geometries, 9 textures |
| Canvas | 1440 x 900 at DPR 1 (cap 1.75 stated) |
| LCP | lens poster, 224 ms local |
| Layout shift | 0.0007 |
| Canvas clears in 5 s at rest, tour stop | 0 |
| Canvas clears in 5 s at rest, landing | 26 |

- **The landing is not rendered on demand.** The stage asks for a new canvas frame on every video
  frame whenever `optics.miniature > 0.01`, and at scroll 0 that value is 1 while the picture's
  actual opacity (`miniature × axis`) is 0. On real hardware that is a full physically shaded
  frame at video rate for as long as the visitor sits on the hero. Gate on the product.
- **Console is not clean.** `THREE.Clock: This module has been deprecated` on every load. The
  brief says no warnings. (The `GPU stall due to ReadPixels` lines are this container's driver;
  check a real GPU and tell me what you see.)
- Clip requests are aborted and refetched as stops change, including walkthrough.mp4 itself.
  Confirm the second fetch is served from cache.
- A visitor entering at `/#notes` transfers 3.3 MB in the first 9 s: the notes clip (496 KB), the
  clip after next (624 KB), and the walkthrough they are not looking at (697 KB).
- Six marketing font files from the root layout (about 206 KB, preloaded) arrive on a page that
  sets nothing in them. Inherited from the base, still yours to notice.
- The one-event lag in section 5 item 8 is a robustness issue as well as a visual one.

## 9. The new brief: dome camera. What I will attack in round 2

I have read the plan relayed to me (dome in the foreground with the phone reflected in the
bubble; in from the front through bubble, LED board, front element and iris into the dark, phone
resolves; focus ring in macro inside the bubble as the index; dome face-on at the close; 23
features in groups of 4, 8, 5, 3, 3). Nine things to have answers for.

1. **Say the story in one sentence, then make every frame obey it.** Round 0's thesis was "the
   lens is aimed at the phone, the phone is what it resolves". Going in through the front of a
   camera and finding the phone in the dark is a different story: the phone is what the camera
   recorded. That is a good story for this product (it is literally what the app is for), but it
   is a new one. Write it down, change "Scroll to look through" to match, and do not mix it with
   the old one.
2. **Layperson test, whole silhouette.** A dome in macro is a glass ball. The first pass already
   cropped its own tells off the landing. The landing must show bubble, trim ring and base in one
   read, in an orientation people know (most people have only ever seen a dome from below, on a
   ceiling). I will cover the copy and the phone and ask what the object is.
3. **Name the new signature frame.** The inverted miniature belonged to the rear element. From
   the front it is gone. What replaces it?
4. **The reflection must not be another sticker.** A phone reflected in a bubble is curved,
   small, brighter at grazing angles and wrapped round the sphere. See section 5 item 4.
5. **Hardware truth, to verify against a real unit before modelling:** the foam light-seal ring
   between lens and bubble that stops IR bouncing back into the lens; the photocell on the LED
   board; tamper screws on the trim ring; whether an IR dome's bubble is smoked at all (many are
   clear with a black inner liner, because smoke eats IR). 850 nm glowing dim red is right.
6. **Glow without bloom.** Round 0's B4 still stands: a transparent canvas, a transmissive
   bubble and post-process bloom do not compose. Shells and sprites.
7. **Stay in lane.** No pan, no tilt, no LED-by-LED progress, nothing taken apart, no part
   callouts. The dome is Housing's kind of object, so the difference has to be visible in one
   frame: this one is about glass and light.
8. **Every defect in sections 5 to 8 carries over** unless the rebuild removes it: seam and flat
   interior, dead frames, chrome arriving early, the one-event lag, ring hit targets, label
   repetition, 1920 headline, sub-10 px mono, close and page-end collisions, portrait close,
   phone size on mobile, landing render loop, console warning.
9. **The catalog.** Opener for a group of 8. A rest inside the group of 8. A designed empty-phone
   state for features with no capture, which I will judge as a screen, not as a placeholder.

## 10. Round-0 ledger

| ID | Status | Note |
|---|---|---|
| D1 optical story, no pan | Met | Restate for the dome (9.1) |
| D2 composition with budgets | Partly | Fits at 1440, 1280, 390. Fails at 1024 and 1920, and at the close everywhere |
| D3 recognition | Superseded | Owner changed the object. Diamond iris, 1:1.4 and standard focal steps were done |
| D4 glass strategy | Partly | Shells give stacked reflections on the bench. Interior is grey and seamed |
| D5 lens present in the tour | Met, small | Ring is real. It is 20% of the width |
| D6 one job per verb, triggered text, no snap | Met | Focus verb does not touch the phone yet |
| D7 opener shows the phone | Met | |
| D8 ring not a rail, names, index | Partly | Hit targets wrong below the index |
| D9 mobile with numbers | Partly | Designed. Phone illegible, enlarge dropped, 38x34 keys |
| D10 budget | Met | 18.0 viewports, first feature at 1.5 |
| D11 signature frame | Met, now void | Needs a successor |
| D12 no invented readouts | Met | |
| D13 type and grid spec | Partly | Table delivered. No longest-string fits. 1920 wrap |
| D14 clip swap, late 3D, deep link, poster | Mostly | Ring pops in on deep link |
| D15 close shows something new | Partly | Desktop only, and it collides with the copy |
| D16 rocker, inspect, narration, index, reduced-motion video | Decided | Second view and inspect were dropped. Inspect needs revisiting for mobile |

## 11. Demands for round 2, in order

1. **The dome passes a layperson's glance on the landing frame at 1440x900, 1280x720 and
   390x844**, whole silhouette, tells in frame, nothing over the phone, headline intact at 1920.
   (`d1440/00-landing.png`, `t1024/00-landing.png`, `d1920/00-landing.png`)
2. **Every scrub position of the handoff is a composed frame, both ways.** No seam, no flat grey,
   iris with material, the picture living in the glass, no empty stage between the exit and the
   opener, chrome and captions only at rest, the lens state current after a jump.
   (`h-055.png`, `h-060.png`, `h-075.png`, `interact/d-wheel-720.png`, `r-060.png`)
3. **The tour does something optical to the phone at each step, the ring takes more of the
   stage, and a click on a ring row goes to that row.** One label, not four. Opener built for 8.
   (`interact/e-listen.png`, `s-11-map.png`, `interact/c-focus.png`,
   `d1280/s-04-group-on-site.png`)
4. **The close and the page end are clean at every size, and portrait screens see the face.**
   (`d1440/s-16-try-dvren.png`, `d1440/z-bottom.png`, `d1280/z-bottom.png`,
   `m390/s-16-try-dvren.png`)
5. **Mobile: the clip can be read, controls are 44 px, nothing prints over the ring, mono is
   11 px or more. And the landing stops rendering when nothing moves, with a clean console.**
   (`m390/s-15-on-device.png`, `m390/s-05-notes.png`, section 8)

## 12. Housekeeping

While starting two captures in one shell command I mis-scoped a variable and a 690-byte log file
was written to `/m390.log` at the filesystem root, outside my two permitted folders. The removal
was blocked by a safety check and I did not work round it. Please delete `/m390.log`. Nothing in
the repository was touched.
