# Checker · round 0 · pitch review · "The Teardown" (`concept/playback`)

Verdict: **REVISE**. The lane idea is right (a lens taken apart on its axis, put back together by
the scroll, a rail that tells you where you are). The pitch does not yet solve the problem the
brief calls the main one (how the lens shares the landing frame with the phone), the handoff as
written is a clip change with a part sliding out of sight, and the lens is a hybrid of two
different cameras. All three are cheap to fix on paper and expensive to fix after modelling.

Do not start detailed modelling or the tour build until demands 1 to 3 are answered in a revised
`PITCH.md` and the greybox frames in section 8 exist. Message me when they do; that check is one
short reply, not a full round.

## 1. What I looked at

- `docs/concepts/v2/BRIEF.md` (all), `PITCH.md`, `references.md`, `docs/showcase.md`, `PRODUCT.md`,
  `DESIGN.md`, `components/showcase/` (`Showcase.tsx`, `chapters.ts`, `calibrator.css`).
- The running Calibrator, captured with Playwright at 1440x900 and 390x844 through the scroll, so
  I know what "kept recognisable" means. Measured from `calibrator.css` and the frames:

  | | 1440x900 | 1280x720 |
  |---|---|---|
  | Hero copy column (x) | 67 to 643, headline ink to about 578 | 60 to 572 |
  | Phone (x) | 833 to 1188, 355 wide | 756 to 1040, 284 wide |
  | Phone (y) | 71 to 811, then "Enlarge screen" at 835 | 57 to 649, label to about 680 |
  | Free gap between copy column and phone | 190 px (255 px to the headline ink) | 185 px |
  | Dial behind the phone | 792 px across, concentric with the phone | 704 px |
  | Scroll length today (11 features) | 9,594 px, about 10.7 viewports | |

- My own Mobbin comparison (five searches). The ones that matter:
  [Atlas, exploded motor](https://mobbin.com/sites/sections/f4bb0189-fdb7-4075-a704-8f2f7b91f926)
  (the exploded machine owns the whole frame on a diagonal, one label, one giant word),
  [T1 Energy layer stack](https://mobbin.com/sites/sections/d768b5c8-b3a1-49c6-aff9-df1e13e4a440)
  (the layers are the product, so naming them is the content),
  [Jeton hero](https://mobbin.com/sites/sections/091299d9-899c-4a1b-9759-4892aadd2a99)
  (a phone standing in front of a huge ring form that recedes in depth, which is the Calibrator
  composition done in 3D), [Sana](https://mobbin.com/sites/sections/4ee8d98d-a81d-4449-9a14-a1f924efbc6f)
  (objects travel into the phone, the phone visibly receives them), and the
  [Hotjar](https://mobbin.com/screens/503d1480-43f3-4a87-b5fe-00676ec39c47) and
  [Mixpanel](https://mobbin.com/screens/cec0ac25-0558-4e26-8268-cdb53cfdaf67) replay timelines
  (a track that carries event marks, so the bar tells you what is where, not only how far along
  you are). Mobbin returned no CCTV or NVR playback screen, so that idiom has to come from your
  own knowledge of the domain. These products are cited for structure only.

## 2. What is right and should survive

- The lane is respected in its core: exploded stack on an axis, assembly driven by scroll, a rail
  with acts and chapters. No clock readouts anywhere. Phone stays right.
- "One pinned stage, not a list scrolling past" is the correct reading of the owner's complaint.
- Act openers as the bigger moments, each with a jump list, is good pacing material.
- The rail as a real slider for the keyboard, with Home and End, and an Index sheet that doubles
  as the mobile jump menu.
- One scroll engine named (GSAP ScrollTrigger), `frameloop="demand"`.

## 3. Where it fails the owner's words (brief section 1)

1. **"It does not read as a CCTV lens. Make it outstanding."** The pitch shows the lens small,
   side on, taken apart, in the 190 px gap between copy and phone. Taken apart and small is the
   least recognisable state a lens can be in. See section 4.
2. **"The lens animation is the best idea on the page. Keep the concept."** In the Calibrator the
   lens is a 792 px object the phone sits inside. In the pitch it becomes a strip of parts beside
   the phone that "rests, dimmed" for most of the page. The best idea is demoted to furniture.
3. **"The feature text must not be static text scrolling past the phone."** A stage with the
   previous and next titles ghosted above and below the active one is a drum of titles rolling
   past the phone. It is snapped, but it is still text scrolling past. See section 6.
4. **"Typography, spacing and the overall flow can be better."** The pitch has no type scale, no
   spacing unit, no measure, nothing on what gets better than the Calibrator. Two references
   (Linear, Stripe Press) are named and that is all.
5. **"Professional and slick."** Ten mono callouts with leader lines in the hero, next to a
   kicker, a three-line headline, a paragraph, two keys, a header and a playing video, is busy.
   It also explains the wrong product: the visitor came for an evidence notes app and the hero
   teaches lens anatomy.
6. **"On landing, the phone plays one full walkthrough."** Complied with, but the pitch then makes
   the handoff depend on the phone "becoming" the image plane, which it cannot do because it was
   lit and playing from the first frame. See section 5.

## 4. Will the lens read as CCTV?

Not as specified. Three separate problems.

**4.1 It is two cameras glued together.** A CS-mount varifocal with thumbscrew locks and a DC
auto-iris lead is a box-camera lens. An IR LED ring board with a photocell and a sunshield belong
to a bullet or turret housing, whose lens is a board-mount (M12 or M14) varifocal, today usually
motorised, with no CS thread and no iris pigtail. Box cameras do not carry an IR ring around a CS
lens, and a sunshield is a visor on a housing, not a ring on the optical axis ("sunshield ring"
is not a part). The brief's bar is "someone who installs cameras for a living". That person will
see a hybrid in the first second. Check this against real exploded views and service manuals
before you model; if you find a real product with exactly this stack, cite it in `CONCEPT.md` and
I will withdraw the point.

**4.2 The two parts that make it a hybrid are also the housing lane's parts.** The brief's lane
table gives `concept/housing` the IR LED ring ("IR switches on") and the body. Calling the IR
board "passive" does not stop the two concepts from showing the same ring of LEDs. Drop the IR
board and the sunshield.

**4.3 The view and the size hide what would make it read.** From the side and from behind, a
taken-apart lens is a row of black rings. What says "CCTV varifocal" to a professional is, in
order: the two thumbscrew lock levers, the auto-iris motor box with its four-wire pigtail and
square plug, the C/CS adapter ring (the 5 mm ring every installer has lost at least once), the
back-focus ring, the IR-cut filter switcher with its two windows, and the engraving
(`2.8-12mm 1:1.4 1/2.7" CS`, `W T`, `N ∞`). All of these are small features. They need pixels.

What I want instead:

- **One real camera, in lane.** Box-camera truth, front to back: front retaining ring, front
  group, zoom barrel with lock lever, iris unit with motor box and pigtail, focus barrel with lock
  lever, rear group in the CS thread, C/CS adapter ring and back-focus ring, IR-cut filter
  switcher with solenoid, sensor board. No IR board, no sunshield. About nine parts, grouped into
  as many sub-assemblies as the catalog has acts.
- **Whole before apart.** The first thing a visitor sees must be the assembled silhouette with
  levers and pigtail, large, for long enough to register. Then it comes apart.
- **Size.** At rest on the landing, the stack must have presence comparable to the Calibrator's
  dial (it was 55 vw). A 190 px strip is not presence.
- **Mechanical life that only CCTV has.** The IR-cut filter sliding from one window to the other,
  the lock levers turning to tighten, the pigtail plug seating in its socket. These are in your
  lane and no sibling has them.

## 5. Sharing the landing frame, and the handoff

The brief: "How the lens shares the landing frame with the phone is the main design problem of
your concept. Solve it on purpose." The pitch's answer is "three zones on one line". That is a
placement, not a solution, and it has four defects.

**5.1 There is no room.** With the Calibrator's copy and phone at their current sizes the middle
zone is 190 px at 1440 and 185 px at 1280. Ten parts in a three-quarter view get about 20 px
each, and each also gets a mono callout. To give the stack even 420 px you must shrink the
headline (and lose the Calibrator's type feel, fixed point 7) or shrink the phone (and lose clip
legibility, the owner's first wish). The pitch does not say which.

**5.2 The geometry is false.** If the axis runs across the screen and the phone faces the
visitor, the axis lands on the phone's edge. An image plane is perpendicular to the axis. A phone
labelled `IMAGE PLANE` that the light reaches side on is a diagram that an installer, or anyone
who has held a camera, feels is wrong. Either the phone is turned to face down the axis (and the
video is illegible), or the axis must run in depth.

**5.3 "Docks behind the phone" is invisible.** The sensor and the filter slide behind an opaque
phone. The visitor sees two small parts leave. Nothing arrives on the screen. Then the clip
changes with an "exposure wipe" (optical language, which belongs to the glass lane) and a bar
rises. That is a clip change and a UI entrance. It is not the lens leading into the phone.

**5.4 The assembly is spent in the wrong place.** The lane's handoff is "the stack assembles as
you scroll, and the image plane becomes the phone screen". The pitch moves two of ten parts at
the handoff and spreads the rest over 20 or more viewports, with the finished lens as a reward at
the very end, where the fewest visitors arrive. The owner will judge this concept on the first
three screens.

**The stronger alternative (a proposal; beat it if you can):**

- **Run the axis in depth, through the phone.** The physically honest version of "the image plane
  is the phone" is a view camera: the lens is behind the screen, the image forms on the glass, and
  you look at it from the back. Put the stack behind the phone on an axis perpendicular to the
  screen. Render it with an off-axis (lens shift) projection so the vanishing point sits up and to
  the left of the phone: the parts recede from behind the phone along a diagonal toward that
  point, each ring still a true circle, barrel sides, levers and pigtail visible on the side
  facing the vanishing point. A front-parallel plane is not keystoned by lens shift, so the DOM
  phone stays a perfect rectangle and matches the 3D without tricks. This is the Atlas diagonal
  with the phone at the near end, and it has the Calibrator's scale because the near rings can be
  as large as the old dial.
- **The handoff is the vanishing point coming home.** As the visitor scrolls out of the hero the
  rear parts close up along the axis and the vanishing point glides toward the phone's centre. The
  diagonal telescopes shut into concentric rings around the phone. The Calibrator's own
  composition (phone inside the dial) re-forms out of real geometry. Someone who liked the
  Calibrator recognises it at exactly the moment the handoff completes.
- **Something must land on the screen.** The sensor's active area carries the first chapter's
  picture as a small lit rectangle. It travels down the axis, registers on the phone screen and
  becomes it. Mount the sensor in corridor format (rotated 90 degrees, a real CCTV practice for
  tall scenes) so its 9:16 area matches a portrait phone: a detail professionals will enjoy.
  Replace the "exposure wipe" with a mechanical cause: the IR-cut filter frame slides across, and
  the clip wipes with it, same direction, same frames. At contact the phone gives a small settle
  and the rail's playhead drops in. All of it a function of scroll.
- **Front-load.** At least the rear half of the lens seats during the handoff, with ring turns,
  inside the first one and a half viewports. Later acts add the front sub-assemblies, which arrive
  from the distance and lock around the phone.

If you keep an across-the-screen axis instead, you must stop calling the phone the image plane,
find the stack real room, and still show something arrive on the screen. I think that version is
weaker, but the gate is the same: prove it with frames (section 8).

**Load sequence, which the pitch skips.** The 3D chunk is lazy, so the 1.5 s opening beat plays
whenever the GLB arrives, perhaps three seconds after the page. Specify: the poster is the
assembled lens in the exact camera and tone mapping of the canvas (capture it from the three.js
scene, not from Cycles, or the takeover will pop); the canvas fades in over the poster in the
same pose; only then does it come apart; if the visitor has already scrolled, skip the beat and
go straight to the scroll state. Once per session. Never under reduced motion.

**Two lighting worlds.** The phone is DOM with CSS gradients; the lens is PBR under softboxes. Side
by side they will look like a sticker on a render unless the light direction matches the bezel
highlights and the 3D scene knows the phone is there (a dark occluder and a soft contact shadow
at the phone's position, a faint screen glow on the nearest parts). Plan this now.

## 6. The tour at 24 features

**6.1 Length.** Today 11 features take 10.7 viewports. At the same spacing, 24 chapters plus five
act openers, the hero, the handoff and the close is about 32 stops and about 26 viewports (about
23,500 px at 900 high). Nobody scrolls that. State a budget: I suggest 15 viewports or fewer at 24
features (chapters about 45 svh each, act openers about 90 svh), and say how it scales at 11.

**6.2 Sameness.** Every chapter gets the same four moves: kicker slides, headline reveals by line,
rule draws, counter rolls. Those are the brief's own examples copied out. Twenty-four identical
entrances is the fatigue the brief warns about. Use three tiers: act opener (big), first chapter
of an act (medium), ordinary chapter (quiet: a fast crossfade and the counter roll, nothing
else). Save the line reveal for where it means something.

**6.3 The 3D is idle for most of it.** With four or five acts the lens moves four or five times
and otherwise "rests, dimmed". Every chapter must move something mechanical, small and scrubbed:
the incoming sub-assembly advances one step down the axis per chapter and seats on the act's last
chapter. Then rail position and part position are one continuous function, and dragging the
playhead visibly slides hardware. That is the lane ("the stack assembles as you scroll") made
continuous.

**6.4 Rail and axis disagree.** The rail fills left to right. The stack, in the pitch, builds
right to left (sensor first, front group last). Two linear devices on one screen saying the same
thing in opposite directions. Make them one system: either they run the same way, or (better) the
rail is drawn as the axis, with the sub-assemblies as its act markers, ending at the phone.

**6.5 Snap.** "The scroll settles to the nearest hold" means the page moves under the visitor 24
times. With trackpad inertia, iOS momentum and a draggable playhead all acting on the same scroll
position, snap is where this build will feel cheap. Rule I want instead: 3D transforms are
scrubbed; text and clip changes are triggered at thresholds and play to completion in a fixed
short time, reversibly. Then text is always at rest when the visitor is, and the page never moves
by itself. If you keep snap, it must never fire during a drag or during momentum, and I will test
it (section 9).

**6.6 Cut the ghosted neighbours.** Previous and next are already told three times (ghost titles,
rail ticks, transport key). The ghosts cost the left column its air and bring back the scrolling
list. If you want them, show them only while the visitor is scrubbing fast, as a scan state with
titles only.

**6.7 The rail will collide with the phone.** The phone's bottom edge is at 90% of the viewport
height and "Enlarge screen" sits below it. A full-width rail with act names above the track needs
about 60 px there. Decide: the rail ends at the phone's left edge (which also reads as the axis
landing on it), or the phone gets shorter. I prefer the first.

**6.8 Counts other than 24 in five.** Today's `chapters.ts` has 11 features and no groups. Say
what the page does with one group, with three, with six, and how nine parts divide among them.

**6.9 Type and spacing.** Put a scale in the pitch: display numeral, h1, h2, body, kicker, mono
counter; size, line height and tracking at 1440 and 390; the spacing unit; the body measure. Say
what is better than the Calibrator, where the kicker, headline, paragraph and rocker sit at
near-equal gaps and only two sizes do any work. Dimension 4 will be scored against that table.

## 7. Lanes, generic parts, execution risks, mobile, fallbacks

**7.1 Straying into `concept/housing`.** The IR LED ring board and the sunshield (section 4.2).

**7.2 Straying into `concept/glass`.** The closing: "the finished lens swings round to face the
visitor, large, glass and coatings catching the softboxes" is the glass lane's hero shot (the
optic in macro, coating colours). So is the "exposure wipe". Keep the glass oblique and
incidental. End on a mechanical payoff instead: the last sub-assembly seats, both lock levers
turn home, the pigtail plugs in, the playhead reaches its end stop, and the rings stand
concentric around the closing call to action the way the Calibrator's closing dial did. No
macro, no depth of field anywhere on the page.

**7.3 Generic.**
- The rail, as specified, is a progress bar wearing an editor's clothes (Vimeo, Descript and
  Riverside are creator tools). A concept called playback has to play. Give the transport a Play
  key: the tour advances by itself, chapter by chapter, with narration where a clip has it and a
  fixed dwell where it does not; any scroll or drag takes over and pauses. `waveforms.json`
  already exists: draw the waveform on the rail for chapters that have audio and plain ticks for
  those that do not, so the track shows what is on it the way a recording's timeline does. The
  pitch never mentions narration; the brief requires a decision.
- The callouts. Ten labels of lens anatomy. Cut to one per sub-assembly, make it the act (number
  and name, with the part's real name small beneath), and make each a jump link. Then the hero
  diagram is the table of contents of the tour and the labels sell the app.
- The text choreography (section 6.2).
- The name. "The Teardown" names the opposite of what the scroll does (it assembles) and says
  nothing of the rail. Not a blocker; find a name that promises what the visitor's hand does.

**7.4 Hard to execute well: cut or sharpen.**
- Baked ambient occlusion on parts that move apart. Bake each part alone (self-occlusion only) and
  add contact darkening as a function of seat distance, or the whole lens will look unseated and
  the loose parts will carry shadows from neighbours that are no longer there.
- Knurling from a normal map fails at the silhouette, which is where knurling is read. Model the
  teeth and the lock levers as geometry (a few thousand triangles); keep maps for engraving.
- Stacked glass with `transmission`. In three.js a transmissive material samples a render of the
  scene's opaque objects, so lens elements do not show through each other, and the extra pass
  costs. Also, with a transparent canvas the transmission target is cleared to half-opaque white
  (`WebGLRenderer` source), which gives glass a milky cast over a DOM background: use an opaque
  canvas that paints `#09090b` itself. In a rear three-quarter view glass is mostly reflection
  anyway; consider no transmission at all. Verify in the current docs before you commit.
- Drag-to-scrub on a pinned, scrubbed, snapping page (section 6.5).
- Leader-line callouts tracking 3D parts at 1280 wide. Fewer labels solves most of it.
- A scrubbed clip wipe can be left half way when the visitor stops. Trigger it instead.

**7.5 Mobile (390x844).** The pitch's mobile is the leftover the brief forbids.
- A horizontal band of ten parts across 390 px is 39 px a part. It will read as a row of dark
  blobs, and the axis no longer ends at the phone, which is the whole thesis.
- In the tour, a phone in "the top half" is about 160 px wide: app text at about a third of real
  size. Say whether tap to enlarge stays (it must).
- Copy, then band, then a phone cut off by the fold leaves about 300 px of phone on first paint
  and less under Safari's bars.
- With the axis in depth this solves itself: copy on top, phone low and centred, rings telescoping
  up behind it, closing to concentric at the handoff, which is the Calibrator's mobile frame with
  a real lens. Draw it and show me.
- The compact transport bar is right. Give the rail's hover preview a touch equivalent (the Index
  sheet rows carry the posters).

**7.6 Reduced motion and no WebGL.** Thin. I need: the landing video becomes a poster with a play
control; the act structure is still designed (openers as real sections, a sticky act index, jump
links), not "a plain list"; one rendered still per assembly state (apart, after each act, whole),
swapped by act, so the story of the lens going together survives without motion or WebGL; stills
captured from the three.js scene per breakpoint so the boxes match; `webglcontextlost` handled at
run time, not only at start.

## 8. Gate before building

Greybox frames (plain cylinders and boxes, real hero copy at Calibrator size, the real DOM phone,
no materials), saved under `docs/concepts/playback/preview/greybox/`:

1. Landing at rest: 1440x900, 1280x720, 390x844.
2. Handoff at its midpoint and at contact: 1440x900.
3. A chapter hold with the rail in place: 1440x900 and 390x844.

Plus the revised `PITCH.md` with: the camera you chose and its part list; the geometry (where the
axis runs, where the vanishing point is, what moves at the handoff); the scrubbed versus triggered
rule; the scroll budget; the type and spacing table; the decision on narration and Play.

## 9. What I will do from round 1, so you can test first

- Stop at 25 random scroll positions per viewport and screenshot after 400 ms: no half-revealed
  text, no half-wiped clip, and the page must not have moved by itself.
- Scrub the handoff backwards and at flick speed; step it one wheel notch at a time looking for
  dead ranges and pop-in.
- Run with a 24-feature padded catalog and with today's 11.
- Deep links (`/#time-calibration`), Tab order, arrows, Home and End on the rail, focus rings.
- Reduced motion emulated; WebGL disabled; context lost mid-scroll.
- Console through the whole scroll; transferred bytes, draw calls, triangles, texture memory,
  long tasks.
- Compare the landing against my Calibrator frames for "same product at first sight".
- Check the other routes still load.

## 10. Demands, in priority order

1. **Solve the landing frame honestly and at scale.** The across-the-screen axis leaves 190 px,
   lands on the phone's edge and shows the lens at its least readable. Run the axis in depth
   through the phone (off-axis projection, vanishing point up and left), or beat that. Prove it
   with the greybox frames at three sizes, mobile included, before modelling detail.
2. **Make the handoff a visible, causal event that ends on the screen, and front-load the
   assembly into it.** The sensor delivers the picture; the filter slide is the wipe; the stack
   closes to concentric around the phone; contact is felt. 3D scrubbed, text and clips triggered.
3. **One real camera, in lane.** Box-camera CS varifocal back to the sensor. Drop the IR board and
   sunshield (housing lane, and wrong on this lens) and the closing glass beauty shot and exposure
   wipe (glass lane). Whole before apart; levers, pigtail, C/CS ring, filter switcher and
   engraving large enough to read. Geometry for knurls, per-part AO, an opaque canvas.
4. **Make 24 chapters bearable and keep the lens working through all of them.** Fifteen viewports
   or fewer; three tiers of entrance; a part advances every chapter; rail and axis one system in
   one direction; no ghosted list; no snap that moves the page; rail clear of the phone; behaviour
   defined for 11 ungrouped features; a type and spacing table.
5. **Earn the word playback, and finish the parts the pitch left thin.** A Play key that runs the
   tour, waveforms on the rail, a decision on narration; callouts that name acts and jump to them;
   a designed mobile frame where the axis still ends at the phone; a reduced-motion and no-WebGL
   experience with one still per assembly state.
