# The Watch · checker · round 0 (pitch review)

Branch `concept/housing`, nothing built. This round judges `docs/concepts/housing/CONCEPT.md`
only. No scores in round 0.

Read: the shared brief (`origin/claude/magical-cori-n1ga02:docs/concepts/v2/BRIEF.md`),
`docs/showcase.md`, `PRODUCT.md`, `DESIGN.md`, everything under `components/showcase/`
(`Showcase.tsx`, `Phone.tsx`, `useTrack.ts`, `chapters.ts`, `calibrator.css`) and
`public/showcase/hero.webp`. Five Mobbin section searches, four results each (links at the end).
Not run: the site (no `node_modules` yet, and there is nothing of this concept to run).

## Judgement

The premise is sound and squarely in lane: a mounted camera that may only pan and tilt, that
watches the phone, with the catalog as a DVR multi-view. The wall is a real audience insight.
As written, though, it is not yet one of three shippable options. The camera is a gutter-sized
mascot that faces away from us for most of the page, the handoff ends in four corner brackets
and changes nothing, and the tour repeats one tic 24 times. All three can be fixed on paper
before a line of code. Fix them there.

## What is right. Keep it.

- "It never translates. It only pans and tilts." A real rule. It gives the page a behavioural
  handoff that neither sibling lane can reach, and it is honest about what a mounted camera is.
- The camera sits between the thing you read and the thing you watch. Clear spatial logic.
- The wall. Officers have stood in front of that grid in every back office. Nothing else in
  the pitch is as specific to this audience.
- Channel numbering derived from the catalog. Fits the product and the Calibrator's numbering.
- IR as per-emitter cards instead of a full-screen bloom pass on a transparent canvas. Right
  instinct for the budget (but see D9 for the trap next to it).
- One scroll engine, sticky pinning, one persistent phone.

## Demands

Ordered by impact. IDs are stable: later rounds will refer to them.

### D1. The camera is too small and you have not said how big it is

The pitch puts the mount "at roughly 54% of the width, in the gap between the hero copy and the
phone". In the Calibrator's geometry that gap is about 190 px wide at 1440x900 (copy ends near
x=643, the handset starts near x=833) and about 185 px at 1280x720. A turret that fits that gap
is 150 to 180 px across. At that size the engraved bezel text is 3 px tall, the coating colours
are four pixels, and the photocell and mic port do not exist. The owner called the lens "the
best idea on the page" and asked for it to be "outstanding". The Calibrator's dial was 792 px
across at 1440. The pitch replaces it with something a fifth of that.

Two more collisions hide behind "roughly 54%":

- The Calibrator handset is 740 px tall at 1440x900 and its top edge sits at y=71, above the
  header's bottom line (about y=80). At 1280x720 it is the same story (top at y=57, header
  bottom near y=72). If the header hairline is the ceiling, the phone pokes through it, or the
  phone shrinks, or the ceiling stops short. Pick one on purpose.
- A 150 px ball centred at 54% overlaps the handset's left edge by about 20 px.

I need, in `CONCEPT.md`, before the build:

- A dimensioned layout at 1440x900 and 1280x720: copy column, camera box, phone, progress
  control, the ceiling line. Pixel numbers, not "roughly".
- The camera's on-screen size in each state. The ball must be at least 26% of viewport height
  at rest on desktop (about 235 px at 900), or you must show me why smaller still reads.
- At least one beat where the whole camera is at hero scale (the body and IR array, not a macro
  of the glass, which belongs to `concept/glass`). The landing, the opening beat, a group
  opener or the close are all candidates. The close no longer needs the phone large; the
  Calibrator ended on a 435 px dial.
- The breakpoint where "phone on the right" gives way to the mobile layout, and what a
  1024x768 tablet gets.

### D2. For most of the page we will be looking at the back of a ball

"The ball yaws from the visitor toward the phone." If the camera and the phone share the page
plane, pointing the lens at the phone means about 90 degrees of yaw. The face, the IR ring and
the lens go edge-on. For the whole tour, which is nine tenths of the page, the visitor sees a
grey sphere under a puck. That is a smoke detector. The IR ring "comes on" where nobody can see
it. The CCTV read at a glance, the first scoring dimension, is lost exactly where the camera
spends its time.

Mobile is worse. "Camera at the top centre looking down. Phone centred under it." The lens then
points at the floor and the visitor sees the top of the housing.

I need:

- A pose sheet: Blender stills of every resting pose (facing visitor, on the phone, on the
  headline, group opener, mobile) at the real on-page size, on `#09090b`.
- A rule that in every resting pose the lens and at least 60% of the IR ring are visible. That
  means the scene needs depth: the phone is nearer the viewer than the wall the camera hangs
  from, so "looking at the phone" is a three-quarter turn of 35 to 55 degrees, not a profile.
- Each pose also shown as a flat black silhouette. If the silhouette does not say "CCTV" and
  does not say which way it is looking, the pose fails.
- The aim computed from live DOM rects (phone centre, headline box) into the 3D scene, and
  re-measured on resize. People read gaze errors of a few degrees. A camera that looks near the
  phone instead of at it kills the idea.

### D3. The handoff has no consequence

This is the moment the owner loves, and the pitch spends it on four corner brackets and a tag.

- Corner brackets on media are the most common motif on dark technical pages (Retool does
  exactly this on its feature media, see references). They are also the signature of the old
  Case File site in this repo (`DESIGN.md`, "The Corner Bracket Rule": four brackets and a label
  chip around every phone recording). The owner moved on from that site. The climax of this
  concept must not be its leftover.
- In the Calibrator, something travelled from the centre of the lens into the phone. The lens
  caused what the phone showed. Here the phone is already present and already playing. The
  camera turns, a tag prints, and the clip changes as it would have anyway. Take the camera off
  the page and nothing on the phone is different. That is not "leading into the phone".

I need the handoff rewritten so that after it, something on the page is different because the
camera is watching, and stays different for the whole tour. Candidates inside this lane, pick
one and make it physical:

- The IR-cut click. Real cameras switch day to night with an audible filter click and the
  picture changes character. One scrubbed switch of the whole scene's light: the front glass
  stops reflecting the studio and goes dark, the emitters come up, the handset's metal picks up
  a hard highlight from the camera's side and keeps it for the tour. The light on the phone
  then follows the camera's yaw.
- The feed. When the camera locks, a small monitor tile shows what it sees: the handset from
  the camera's angle, monochrome, `CH 01`. That tile is the seed of the wall. The camera, the
  channel and the wall become one causal chain instead of three decorations.
- Recording. Each feature the visitor watches becomes a recorded tile. The wall at the end
  shows what was watched and what was not.

Whichever you choose, the brackets become the mark of a result, not the event. Storyboard the
handoff as six frames (0, 20, 40, 60, 80, 100% of its scroll) with what is on screen in each,
and say what the hero copy is doing in every one of them (see D5).

### D4. Twenty-nine camera gestures, three kinds, all the same

Per feature: glance left, reticle on the headline, leader line to the phone, return, retract.
Per group: turn to face the visitor. At 24 features in 5 groups that is 24 identical glances and
5 identical turns. By feature six it is a tic. By feature twelve it is noise. The brief asks for
a tour that holds at 24 "without fatigue".

It is also too much at once. In the half second a feature arrives the pitch has: the counter
rolling, two headline lines rising, body lines rising, a rule drawing, the rocker arriving,
reticle brackets drawing around the headline, a leader line crossing the page, the camera
swinging left and back, and the clip crossfading. Nine motions to deliver two lines of type.
"Motion has to help reading." Brackets drawing around a headline while the visitor reads it do
the opposite.

And the register is wrong. Reticles and leader lines are screen graphics from a game HUD. The
Calibrator's feel is physical: knurled metal, etched ticks, keys that travel. One is not a
dialect of the other.

I need:

- A motion budget per ordinary feature: at most three things move, readable within 450 ms.
- Three tiers, stated: group opener (big), first feature of a group (medium), ordinary feature
  (small). The camera glance is spent on tiers one and two, not on all 24.
- Never two locked targets at once. Either the headline or the phone carries marks.
- Marks drawn like the Calibrator's engraving (1 px, chalk or the one orange, no glow, no
  blink, no scan lines), or justified as real DVR on-screen text. Not both, not neither.
- A rule for a fast scroll across many features. I suggest it reads as channel surfing: the
  counter rolls, posters flick, the camera holds on the phone, and only the feature you land on
  plays its entrance. Six queued entrances after a fling is a blocker.

### D5. "Timed sequences fired by scroll position" is the Calibrator again

The owner's complaint was static text swapped as you scroll. The Calibrator already fires a
timed rise on each change of the active feature (`cal-rise .38s`). The pitch keeps that model
and reveals by line instead of by block. The only scroll-linked motion it gives the copy is
"a small drift". That will not read as "real motion" to the person who asked for it.

The pitch also asserts that text is never half-revealed at rest, without saying what the
resting states are. With position-fired sequences there is a band of scroll where the old copy
has left and the new copy has not fired. If I stop there, the left column is empty.

Third, the camera is described as both continuously scroll-driven and running timed glances.
Two controllers on one rotation jitter.

I need a written state model:

- Every scroll position maps to exactly one fully readable resting state of the copy column
  (hero, opener N, feature N, wall, close). No position rests on an empty or mixed column.
- The transit between two features is scrubbed by scroll (the outgoing headline leaves and the
  incoming one arrives as a function of scroll over a short zone), and it settles to the nearer
  state when the scroll goes idle. Say whether settling moves the scroll position (snap) or
  only the animation, and why.
- Reversal mid-transition retargets from the current pose. No jump, no restart.
- The camera's rotation is one function of scroll position with damping. Timed flourishes are
  additive and small, or absent.
- Everything is stateless: load `/#<slug>` cold, or reload at any scroll offset, and the frame
  is identical to arriving there by scrolling (IR on, camera on the phone, right clip).

How I will test it from round 1: I stop the scroll at about 40 arbitrary offsets (every 7% of a
viewport through two groups), wait 700 ms, and capture. Any frame with half-revealed,
overlapping or missing copy is a blocker. I also fling the full page in both directions and
capture during the fling and 700 ms after.

### D6. Group openers are smaller than the features they introduce

"The camera turns back to face the visitor, the group numeral and title take the copy column,
and a strip of that group's channels previews what is coming. The phone stays put and shows the
next clip's poster." So at the "bigger moment" the phone holds a still, the camera repeats its
landing pose, and the copy is a numeral. Every scroll-told page opens a chapter with a big
number.

Your lane's own tour motion is "channels, a multi-view overview". Use it here, not only at the
end. A handset screen split 2x2 or 3x3 gives tiles with the same aspect ratio as the screen,
exactly as a DVR monitor does. The move every officer has made a thousand times is: multi-view,
pick a channel, it goes full screen. That is a group opener: the handset shows the group's
channels as a split, the camera picks one, it fills the screen and the first feature begins.
Leaving a group can return to the split with the watched tiles marked. This makes the opener
the biggest beat, makes it an index, and makes the wall the same gesture at full size instead
of an appendix. Do this or show me something stronger.

### D7. The wall is asserted, not designed

- App screens are portrait (603x1311). DVR tiles are landscape. Six columns of portrait posters
  at 1440 are about 204 px wide and 444 px tall each. Four rows is about 1,820 px, two full
  viewports. It is never seen whole, so it is never "a wall". It is an app-store screenshot
  gallery. At two columns on a phone, 12 rows run to about 4,500 px, more than five screens,
  after a 24-feature tour.
- A real recorder pages its multi-view (16 per page, `1/2`). That is authentic and it solves
  the count: 11 fits one page, 24 fits two.
- "Hovering a tile plays its clip." Touch has no hover. Keyboard focus is not mentioned. And 24
  video elements are not "only the active clip and the next one".
- "Behind the header's `Channels` button": an overlay with its own focus trap and scroll lock,
  or a jump to the in-flow section? Two instances of the wall means two sets of videos.
- In a DVR a channel is a camera input. One camera and 24 channels will read as slightly off to
  the exact audience the metaphor is for, unless the page says what a channel is here (D3's
  feed or recording answers this).
- `CH 01 · LIVE` is wrong for this audience. Their whole job is the difference between live
  view and recorded playback, and these are recordings. Do not label a recording live.

I need a static mock of the wall at 24 and at 11, at 1440x900, 1280x720 and 390x844, before it
is built into the page: tile aspect and crop, how groups read, what fits in one viewport, the
focus and touch behaviour, and how many videos can be loaded at once (I will hold you to two).

### D8. Mobile is five sentences

"Mobile is designed, not left over." The pitch gives it a list.

- Budget at 390x844: header 56, tick strip 28, a camera tall enough to read 120, copy panel
  (kicker, two headline lines, three lines of short copy) about 190, controls 56. That leaves
  about 390 px for the handset: 187 px wide. With the browser bar showing (about 750 px of
  viewport) it is nearer 145 px. App text in the clip is then 7 to 8 px. The camera has taken
  the room the product needed.
- The pose problem from D2.
- 24 ticks across 350 px is a 14.6 px pitch. Not tappable. (The desktop scale has the same
  problem in milder form: 24 ticks and 4 gaps in about 530 px at 1280x720 is under 20 px per
  target, below the 24 px minimum.)
- "Same handoff, shorter travel." Brackets that fly 20 px from a camera to a phone directly
  beneath it are not a handoff. Mobile needs its own version of the idea.
- Not stated: the mobile landing (copy, walkthrough phone and camera in one screen?), whether
  the tour is pinned on mobile, the total scroll length, what happens when the URL bar
  collapses under a sticky stage.

I need a mobile wireframe with pixel budgets at 390x844 and at 390x700, for the landing, one
feature, a group opener and the wall. State what the camera does on mobile and where it lives
when the phone needs the room. A small persistent camera in a top corner looking across the
handset, with full-width moments on the landing and the openers, is one honest answer. A
handset under 200 px wide with no enlarge affordance is not.

### D9. Material and render claims that contradict each other

Not a code review, but the pitch promises a look that its own constraints may not allow.

- "Physical glass" on a "transparent canvas" with "no extra render targets". In three.js,
  `MeshPhysicalMaterial.transmission` renders through an intermediate transmission target, and
  when the canvas clear alpha is below 1 that target is cleared to white at 50% alpha (checked
  against the current three.js renderer source via Context7). So transmissive glass costs the
  render target you said you would not spend and brings a known halo on a transparent canvas.
  Also check that additive IR cards placed behind a transmissive front glass appear at all: the
  transmission buffer is meant to hold opaque objects. Decide now: transmission with an opaque
  canvas region, or alpha-blended smoked glass with reflections and the emitter cards drawn in
  front of it.
- Baked AO on a ball that rotates in a socket. The contact shadow baked onto the ball travels
  with the ball. Bake each part alone and put the socket shadow on the mount side, or it will
  show as a dark band that rotates.
- The poster. "A poster of the same shot" must come from the three.js canvas itself (same
  camera, environment, tone mapping), not from Cycles, or the fade from poster to canvas will
  pop in brightness and edge quality even with zero layout shift.
- No-WebGL fallback: cross-fading two stills of a rigid object in two poses gives a double
  exposure. Use a short pre-rendered pose sequence scrubbed by scroll, or a hard cut through a
  dip. Say which. Also say what happens on `webglcontextlost` mid-tour: the still must match
  the current state, not the landing.
- Graphite powder coat on `#09090b`. Dark on dark. The Calibrator's dial reads because of bright
  ticks and lit knurl edges. Show the body separating from the ground in a still, without
  leaning on a rim light that the poster will not have.
- IR colour. 850 nm emitters look dull red to the eye. That is a second accent on a
  one-accent page. If you bend them to the orange, the gasket ring, the emitters, the marks, the
  kicker and the active tick are all orange at once. Write the accent budget: what is orange in
  each state, and never more than three things.

### D10. The Calibrator's materiality has left the page

Fixed point 7 asks for "machined-instrument materiality (knurling, tick marks, brushed metal)"
and for someone who liked the Calibrator to "recognise this as the same product on first
sight". The Calibrator's first frame is a 790 px machined dial. The pitch deletes it and keeps
knurling only on a locking ring about 20 px tall. What is left to recognise is the type, the
ground, the orange and the keys. That is a dark SaaS page with a 3D widget.

Name three places outside the 3D model where knurling, etched ticks or brushed metal appear at
a size the eye reads on the landing frame. Ideas that stay in lane: the ceiling as a machined
rail with an engraved pan scale and an index mark under the mount; the progress control as an
etched plate; the handset standing on brushed metal. Also give the type scale you promise
("a fuller type and spacing scale") as a table: display, headline, body, kicker, small mono,
with sizes at the three viewports and the measure of the body copy. The Calibrator headline is
83 px at 1440 with -0.06em tracking. If yours is not close to that, say why.

### D11. Progress control: too close to the playback lane, and too many controls

A vertical line of ticks, one per feature, gaps between groups, active tick highlighted, click
to jump, plus a `07 / 24` readout and previous and next: that is a chapter rail. `concept/playback`
owns "a playback rail with a playhead, acts and chapters, scrub and jump". It is also the
Calibrator's bottom ruler turned on its side. Calling it a tilt scale does not change what it
looks like.

Your lane's progress control is the channel selector. A miniature of the wall (a small matrix,
one cell per channel, rows by group, the active cell lit, click to jump, hover for the label)
is in lane, scales to 24, solves the target-size problem, and teaches the wall before the
visitor reaches it. If you keep a scale, make it physically the camera's: engraved on the mount
and read against an index, moving because the camera moves.

Then count the navigation: scale, readout, previous and next rocker, `Channels` button, wall
section, arrow keys. Choose one primary and say what each of the others is for. Say also
whether the Calibrator's two-view rocker per feature survives: the pitch lists "the rocker keys
last" in the copy choreography and a "previous/next rocker" under the copy. Two rockers under
one paragraph is one too many, and the incoming catalog may not carry second views at all.

### D12. A fixed turret does not move by itself

"Every pose is physically possible." An installer aims a fixed eyeball by hand and locks it with
that knurled ring. Cameras that track are pan-tilt units. Either model it as a small pan-tilt
turret (a visible pan seam at the base, tilt on the ball) or drop the claim and own the licence.
Either way the motion must be a servo's: constant angular speed, a short settle, no bounce, no
squash, no head-tilt. "It looks at you", "it glances": the pitch's language is a desk lamp
mascot. The audience is forensic technicians. Dry, exact, slightly unnerving is right. Cute is
a failure.

Two free ideas in that register:

- Power-up self-test. Pan-tilt cameras sweep their range and return home when they boot.
  A 1.2 s sweep on load is authentic, gives the landing the opening beat it lacks, and covers
  the poster to canvas swap.
- At the close, the camera aims at whichever key has hover or focus (demo or beta). It gives
  the ending a behaviour only this concept can have, and it points at the call to action.
  "Camera back on the visitor, IR off" is the landing again.

Pointer following on the landing is the oldest three.js trick there is. If you keep it, give it
a dead zone, a delay and stepped moves like an auto-tracker. A one-to-one eyeball is a toy.

### D13. Reduced motion at 24 features

"Every feature is an in-flow article with its own phone and poster." Twenty-four full-height
articles with 24 handsets is a very long, very repetitive page, and the camera appears once and
is gone. `position: sticky` is not motion. Reduced motion can keep a pinned handset that swaps
posters instantly as articles pass, group sections, the wall near the top as the index, and
stills of the camera per group in the pose that matches (on the phone, IR on, marks locked) so
the idea survives as composition. Say what the hero walkthrough does (a looping autoplay video
is motion: poster and a play control) and whether clips autoplay (they should not).

## Lesser notes

- Scroll length. At the Calibrator's 82svh per stop, 24 features, 5 openers, the handoff and the
  close come to about 25 viewport heights before the wall. Give the budget: page height at 11
  and at 24, travel per feature and per opener, wheel notches per feature. Offer a way out at
  every opener (skip the group, go to the wall).
- The orange gasket ring. The Calibrator's orange on the object was an index tick. A coloured
  ring around a lens reads as an action camera. An orange witness mark on the locking ring is
  more instrument and closer to the base.
- Narration is "kept" with no design. 11 of 24 features will have audio. Decide whether it
  steps back.
- Landing focal points: a three-line headline, a moving video and a camera staring at the
  visitor. Say which one the eye lands on first and how the other two defer.
- Budget accounting must include decoders (meshopt, and the Basis transcoder if you choose
  KTX2), the HDR, the pose stills and the walkthrough poster. State them when you fill in
  "Assets and performance".
- No timecodes anywhere, including the wall tiles. Fixed point 5 bans clock readouts in the
  hero and handoff, the owner scrapped the digits, and timecode is the playback lane's
  furniture.

## Lane check

- Against `concept/glass`: stay away from macro shots of the optic, focus pulls, iris moves and
  any move through the glass. The large moment in D1 is the whole housing. The coating colours
  and engraved bezel are fine as detail on an M12 lens. They are not your subject.
- Against `concept/playback`: D11. No rail, no playhead, no acts, no timecode. Channels and
  multi-view are yours.
- Inside your own lane you are under-using the two things only you have: the multi-view (D6,
  D7) and IR as a state change (D3).

## Fixed points (brief section 2)

| # | Point | Pitch |
|---|---|---|
| 1 | Dark only | Yes |
| 2 | Phone right, never jumps | Yes on wide screens |
| 3 | Landing: copy left, phone right playing the walkthrough, swap on scroll | Yes |
| 4 | Real 3D CCTV camera, three.js, Blender, leads into the phone | Object yes. "Leads into" not yet: D3. Sharing the frame is answered, but at a size that undersells it: D1 |
| 5 | No clock readouts | Yes. Keep timecode off the wall too |
| 6 | Copy choreographed to the scroll | Claimed, model unclear: D5 |
| 7 | Calibrator type and feel recognisable | At risk: D10 |
| 8 | Catalog-driven, holds at 24 and at 11 | At risk: D4, D7, D11 |
| 9 | Routes keep working, no demo imports | Not addressed. `/features` and `/#<slug>` deep links need a line |
| 10 | Mobile designed | No: D8 |
| 11 | Reduced motion complete, no WebGL required | Thin: D9, D13 |

## Mobbin comparison

Five section searches, four results each. What they say about the pitch:

- Sticky feature list with media on the right is the default pattern of the category:
  [Dovetail](https://mobbin.com/sites/sections/987c2b93-5574-49b7-b9d0-f2b1e2058e9a),
  [Twingate](https://mobbin.com/sites/sections/b4bdf6cc-a6e9-419d-a4f2-15ad921cce5c). The tour
  has to be visibly more than this, which is D4 and D5.
- [Retool](https://mobbin.com/sites/sections/cc463b41-675a-4256-ac9f-88ce9f519687) frames its
  feature media in four corner brackets beside a numbered list. The pitch's signature mark is
  already a commodity: D3.
- Hardware as the hero, large and lit:
  [Zoox](https://mobbin.com/sites/sections/b19088d0-02be-42d6-846e-ae75a755fbb2),
  [Apple iPhone 17 Pro](https://mobbin.com/sites/sections/80cb9fed-b65f-489a-9dba-553e002b3623),
  [Ghost](https://mobbin.com/sites/sections/30a4d56f-6505-49fc-bb49-8d9ecdb7b3c8). In all three
  the object takes a third to a half of the frame and the metal is lit by strong edge
  highlights on a dark gradient. None of them shows hardware at 180 px: D1, D9.
- Bento and tile grids:
  [Linear](https://mobbin.com/sites/sections/940a02f4-40af-4d1c-a41e-0a4d48d9ecf4),
  [Attio](https://mobbin.com/sites/sections/9038df26-d13c-4c95-98d5-62ba4fd5fad3),
  [Profound](https://mobbin.com/sites/sections/afb6005f-7489-4861-a3c1-fa635f6360fd). A grid of
  posters with labels is what everyone has. The wall only earns its place if it behaves like a
  recorder (split, page, select, full screen): D6, D7.
- [Freshman](https://mobbin.com/sites/sections/7715758c-5482-4a9a-9aed-f8e0bf60d30e) shows a
  numbered index with film strips that feels like equipment, not a card grid. Worth a look for
  the wall and the group strips.

No security-camera hardware page came back in these searches, so there is no direct category
benchmark here. The builder's own research should look for one.

## What I will do from round 1

- Capture the whole scroll at 1440x900, 1280x720 and 390x844, read every frame.
- The stop-anywhere test and the fling test from D5.
- Pose and gaze: measure where the lens axis lands against the phone and headline rects.
- Size: measure the camera's box in each state against D1.
- Cold deep links (`/#<slug>` for a mid-tour feature), reload mid-tour, back and forward.
- Reduced motion, no WebGL (canvas context refused), and a forced context loss mid-tour.
- Console on load and through the scroll. Requests: bytes for the 3D chunk, GLB, textures, HDR,
  videos in flight at any moment.
- Keyboard only: tab order through the pinned tour, arrows, the wall, the enlarged phone.

## Demand ledger

| ID | Demand | Round 0 status |
|---|---|---|
| D1 | Camera size, dimensioned layout, one hero-scale beat | Open |
| D2 | Pose sheet, face visible in every resting pose, computed aim | Open |
| D3 | Handoff with a lasting consequence, brackets demoted | Open |
| D4 | Motion budget, three tiers, HUD register, fast-scroll rule | Open |
| D5 | Scroll state model, stop-anywhere readable, stateless | Open |
| D6 | Group opener as multi-view select | Open |
| D7 | Wall mock at 24 and 11, paging, touch and focus, video cap, no `LIVE` | Open |
| D8 | Mobile wireframes with budgets, mobile handoff | Open |
| D9 | Glass, AO, poster, fallback, colourway, accent budget | Open |
| D10 | Machined materiality on the page, type scale table | Open |
| D11 | Progress control in lane, navigation hierarchy, rocker decision | Open |
| D12 | Pan-tilt honesty, servo motion, boot sweep, close behaviour | Open |
| D13 | Reduced motion designed for 24 | Open |
