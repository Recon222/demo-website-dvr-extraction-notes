# The Varifocal · checker round 0 (pitch review)

Reviewed: `docs/concepts/glass/PITCH.md` against `docs/concepts/v2/BRIEF.md`, `PRODUCT.md`,
`DESIGN.md`, the Calibrator code in `components/showcase/` and `public/showcase/hero.webp`.
Nothing is built, so nothing was run. Research: 9 Mobbin section searches (links in section 8),
real-lens datasheets (section 9), and the installed `three@0.187.0` source for one technical claim.

## 1. Stance

**Go with changes. Do not start the page build yet.**

The object is the right one and the thesis sentence is the right one. What sits under them is not
solved: the handoff as described contradicts the thesis, the landing composition does not fit the
space it claims, the lens is on screen for about two of roughly twenty-seven viewports, the tour
motion is one move repeated 24 times, and mobile is a paragraph. Two gates before any page work:
a blocking and composition sheet (demand D1, D2) and a look-dev still of the lens rendered in
three.js (D3). Both are a day of work and both can kill a week of wrong building.

## 2. What is right. Keep it.

- **The object.** A 2.8-12 mm CS-mount DC-iris varifocal is the correct pick inside the glass
  lane. It is the lens every installer has held, loosened, zoomed, focused and locked. The modern
  motorised board-lens module would be more current and far less recognisable.
- **The thesis sentence.** "On landing the lens is aimed at the phone. Scrolling looks through it
  ... the phone is what the lens resolves." That is the whole concept in two lines. Hold the build
  to it literally (see B1, because the handoff section does not).
- **The DC auto-iris pod and cable as the CCTV tell.** Correct instinct.
- **"One continuous camera move with nothing mounted or unmounted mid-way."** Correct principle
  for a handoff that must scrub both ways.
- **Lens vocabulary driving the tour**, group openers listing their features, focus breath on
  clip changes, GSAP ScrollTrigger as the single engine, the name.

## 3. Blocking problems

### B1. The handoff contradicts the thesis, and leaks into both sibling lanes

The landing says the front element is aimed at the phone. Then step 1 says "the lens swings to
face the camera" and "the front element is now a large ring of glass around the phone", and step 2
dollies in through the front with the phone beyond the rear mount.

- The lens has turned its back on its subject. Entering the front element and finding the phone
  behind the mount puts the phone at the **sensor**, not at the subject. This audience knows which
  end of a lens points at the scene.
- "The phone sits where the image lands" is the playback lane's handoff ("the image plane becomes
  the phone screen"), reached by a different road.
- A lens that swings round to face something is a pan. That verb belongs to the housing lane
  ("the camera pans and tilts to find and watch the phone").
- A third of the handoff budget is spent re-blocking from the companion pose to the Calibrator
  pose before any optical idea starts. That is a sign the landing pose is not the real pose.

**Alternative (recommended): the lens never moves, the viewer does. We become the sensor.**

```
plan view, viewer at the bottom

 landing                 mid handoff               tour
 [phone] subject         [phone]                   [phone]
    ^                       ^                         ^
 (front)                 (front)                   front rim, soft, at the frame edge
 [LENS]                  [LENS] viewer inside
 (rear)                  (rear)
    ^                       ^
 viewer, over the        viewer on the axis        viewer has left through the front
 lens's shoulder
```

- Landing is an over-the-shoulder shot: the lens in the near foreground seen from rear
  three-quarter, front pointing into the frame at the phone. Over-the-shoulder is the film
  grammar for "A is looking at B". Rear three-quarter is also the pose where every CCTV tell is
  on show: chrome CS thread, iris pod, pigtail and plug, both thumbscrews, the W/T and N/∞ marks.
- Handoff: the viewer arcs a short way onto the axis behind the mount, goes in through the rear
  element, travels forward through the stack (this is where the lane's macro glass, coatings and
  iris get their moment, from inside), the iris ahead stops down and opens, focus pulls, and the
  viewer leaves through the front toward the phone. Every word of the thesis is now literally true.
- The DOM phone can yaw a few degrees toward the lens on landing (the Calibrator already poses the
  handset in CSS 3D) so the two objects visibly regard each other.

If you keep the front entry instead, then stop saying the lens is aimed at the phone, explain in
one sentence what the phone is to the lens, and show why that is not playback's image plane.

### B2. The landing composition does not fit

The pitch puts a **large** lens **between** the hero copy and the phone, canvas above the phone and
text above the canvas. Measured from the Calibrator layout this concept inherits:

| Viewport | Copy column ends | Phone box | Clear gap between |
|---|---|---|---|
| 1440x900 | x = 643 | x 833-1187, y 71-811 (355 x 740) | 190 px |
| 1280x720 | x = 572 | x 756-1040 (284 x 592) | 184 px |

A large lens does not fit in 190 px. So it runs under the headline, paragraph and keys (bright
speculars behind text), or over the phone (occluding the walkthrough, fixed point 3), or both. A
96 px display size makes it worse: "DVR Extractions" in DM Sans Bold at 96 px with the Calibrator's
tracking measures 680 px, which is wider than the 576 px copy column and ends 86 px from the phone.

Second problem: in "three-quarter profile ... front element aimed at the phone" the glass faces
away from the viewer. The glass lane lands on the side of a black tube on a near-black ground.

Third: the screen-space "optical axis" hairline only looks right if the lens is in pure profile.
At three-quarter the lens axis runs out of the screen and a flat line to the phone will read as
a mistake. And a 40 mm lens drawn larger than a 150 mm phone, with `SUBJECT 0.6 m` printed on a
200 px gap, asks an expert audience to ignore three numbers at once.

**Demand:** box wireframes at 1440x900, 1280x720 and 390x844 for landing, mid handoff, feature at
rest, group opener at rest and close. Real pixel boxes for copy, lens silhouette, phone, controls.
Mark the text-safe zone (no lens highlight above roughly 20% luminance behind any text) and the
phone-safe zone (nothing in front of the phone screen on landing). With the over-the-shoulder
blocking the lens enters from the bottom edge, lower left to lower centre, pointing up and right
at the phone; the copy block moves up to clear it. Wispr Flow's hero (section 8) is a working
example of a companion element that passes under the copy and behind the phone without crowding
either.

Two tests I will run on the landing frame every round:
1. Cover the phone. Does someone who installs cameras say "CS-mount varifocal" inside one second?
2. Cover the headline. Does a stranger say "that lens is looking at that phone"?

### B3. Recognition is asserted, not secured

- **Proportions.** "A large ring of glass around the phone" is a photographic lens. On a 2.8-12
  CCTV varifocal the front glass is a small, strongly curved dome sunk in stepped black baffles
  inside a flat name ring with white printed text. Glass is well under half the barrel diameter.
  Inflate the glass to frame a phone and it stops being CCTV, which is exactly the owner's
  complaint about the current dial. Work from a real dimension drawing and state the ratios you
  modelled (front glass : name ring : barrel : length, thumbscrew size) in `CONCEPT.md`.
- **The crop removes the tells.** "Rear mount cropped off the lower left" cuts the CS thread and
  probably the pod and cable. Rule: in every rest pose and every poster, at least two of
  {thumbscrew locks, iris pod, pigtail with its 4-pin plug} are in frame and lit. The plug is the
  single most CCTV-specific part and the pitch does not mention it.
- **The iris.** A seven-blade heptagon is photography. DC-iris units in these lenses are
  galvanometer driven, carry an ND spot filter on a blade (that is how the spec sheets reach
  "F1.4 to F360"), and sit closed until the camera powers them. I could not verify the blade count
  or aperture shape from a public source; my recollection is two notched blades making a diamond.
  Find a teardown photo of a real unit and model what is there. If it is a diamond, you have a
  transition shape nobody else on the web is using. If it really is seven blades, show me the
  photo and keep it.
- **Focal steps.** "2.8, 4, 6, 9, 12 mm": 9 is not a focal length anyone in this trade has seen
  on a box. The printed steps are 2.8, 3.6, 4, 6, 8, 12. Use 2.8 / 4 / 6 / 8 / 12.
- **Notation.** CCTV lenses are marked `1:1.4` or `F1.4`, not `f/1.4`.
- **Black on black.** A black anodised barrel on `#09090b` has no silhouette unless the lighting
  is designed for it. The pitch names materials and no light plan. Say where the rim strips are.

### B4. "The real DOM phone is visible through the real 3D glass" is not what three.js will do

Checked in `node_modules/three/src/renderers/WebGLRenderer.js` (0.187.0, `renderTransmissionPass`):

- The transmission pass renders **opaque objects only** into the buffer that transmissive
  materials sample. Stacked transmissive elements do not see each other, and the front element is
  drawn over the inner ones. The "stacked reflections" that are supposed to carry realism will
  not appear with plain physical transmission.
- When the clear alpha is below 1 (a transparent canvas), that buffer is cleared to **white at
  50%**. Physical glass over the DOM phone shows grey haze, never the phone.

So the pitch's two load-bearing choices (physical glass, transparent canvas over a DOM phone) fight
each other. Decide now:
- Glass as reflection-only shells (alpha or additive blended, coating tint and iridescence on the
  specular, one shell per surface, explicit render order). Soft focus on the phone is then a CSS
  blur on the DOM element, which is a cost on a playing video and needs a plan for Safari and
  mobile. Or
- Bring the phone picture into the scene as a video texture for the handoff only, get true
  refraction and depth of field, and swap to the DOM phone at a pixel-aligned, colour-matched
  rest frame. Or a mix.

Bloom on a transparent canvas is its own trap. Either prove it composites or drop it for sprites.

### B5. The lens leaves the page for the whole tour

"The lens is now behind the viewer." The owner's favourite idea, the most expensive asset and the
only thing that makes this the glass concept is then absent for 24 features and 4 or 5 openers,
and comes back for the close. What remains is a sticky phone, blurred text and a flat scale. That
is a template with a filter on it, and it loses the machined-instrument presence the Calibrator
kept by turning its dial behind the phone through the tour (fixed point 7).

**Demand:** the lens stays physically present through the tour, rendered on demand. The honest
way: the tour is still the view through the lens. Keep a soft arc of the front barrel at the
frame edge, and make the progress control the **real focus ring** (a slice of the modelled barrel
with its markings and the orange index), which visibly turns when the feature changes. The zoom
ring turns at a group change. "Focal distance as progress" is then something the visitor sees a
mechanism do, not a label.

### B6. Tour motion: one big move repeated 24 times, plus a scroll snap

- Every feature "arrives small, soft and dim, holds, and leaves larger and soft". That is a
  zoom-through. Twenty-four zoom-throughs is the classic vestibular trigger and the classic
  showreel cliché, and at the midpoint two soft text blocks overlap in one column.
- It is also the wrong optical verb. Travelling along the axis is a dolly. The lane says
  **focus**.
- "A settle rule snaps the scroll out of any transition zone." Snapping fights trackpad inertia,
  keyboard paging, anchor jumps, touch and the mobile address bar, and it is in tension with
  "scrubs cleanly at any speed".

**Alternative: give each optical verb exactly one job.**

| Verb | Used for | How often | Size of move |
|---|---|---|---|
| Dolly | the handoff, and nothing else | once | the big one |
| Zoom | group change. Zoom ring turns, field tightens, opener sets | 4 or 5 times | medium |
| Focus | feature change. Ring turns a notch, rack between two text layers, about 1% breathing, no travel | 19 to 24 times | small |
| Iris | clip change. A short exposure settle on the phone, as an auto-iris does when the scene changes | every clip | smallest |

For the at-rest rule, do not scrub text at all. Scrub the 3D. **Trigger** text: crossing a
threshold plays a 350 to 500 ms enter or exit on its own clock, reversible and interruptible, so
type is never left half way wherever the wheel stops. If you still want a snap, it must be
proximity only, directional, and never pull the visitor backwards. Say which, with numbers.

### B7. The group opener hides the phone

"The iris closes over the phone" at each group opener. If the visitor stops there, the thing that
fixed point 2 says stays on the right is behind a closed iris. Define the rest frame of an
opener: the phone is visible in it (first clip of the group, poster or playing). The iris may pass
over as a short timed transition. It may not be a state you can park in.

### B8. The focus scale: a sibling's rail, and not yet an index

- A horizontal strip sliding under a fixed index, one tick per item, draggable, is a timeline
  with a playhead. That is the playback lane's signature. It must read as a ring: curved, part of
  the modelled lens, not a bottom rail. Consider a vertical arc beside the phone.
- 24 unlabelled ticks let nobody jump anywhere on purpose. Required: the feature name at the
  index on hover, focus and drag (a distance-window readout), group names always visible, a
  grouped full index in the header menu, Home / End / arrows, and a "next group" skip.
- Lens units are garnish. `6 mm` cannot be the only thing that says "group 3 of 5: on scene".
  `DESIGN.md` records the same lesson: the class chips were removed because they were "internal
  vocabulary a visitor had no way to decode".
- Apple's focal pill scale (your reference 1) works because each label is the content: tap 200 mm,
  get the 200 mm picture. Here the focal length is a costume on a group number. Do not lean on
  that reference for more than it gives.

### B9. Mobile is described, not designed

- 390x844 landing: lens above the headline, three-line headline, paragraph, two keys, header.
  That is the first viewport. Where is the phone playing the walkthrough?
- "Phone pinned in the upper half": about 360 px tall, so about 173 px wide. The app's 17 pt text
  renders near 7.5 px. Either a bigger phone and tighter copy, or a tap-to-enlarge. The Calibrator
  has an inspect mode (`data-expanded`). The pitch does not say whether it survives.
- A draggable scale on the bottom edge sits on the iOS home indicator and under Safari's
  collapsing toolbar, and a horizontal drag inside a vertical scroller needs a stated touch plan.
- Nothing on mobile GPU cost: DPR cap, simplified materials, the environment prefilter hitch at
  load, CSS blur on a playing video.
- Nothing on short phones (375x667) or landscape.

**Demand:** the same five wireframes as B2 at 390x844, with pixel budgets, before building. A
starting idea worth testing: on mobile the lens is the frame, not a neighbour. The phone sits
inside the barrel opening, headline above, keys below.

### B10. No pacing budget for 24

The Calibrator spends 82svh per stop. Twenty-four features, five openers, hero, handoff and close
at that rate is about 27 viewports in one pinned stage. The pitch gives no number.

**Demand:** a scroll budget table at 11 and at 24 features (svh per feature, per opener, total).
Target under 20 viewports at 24. Reach the first feature within 1.5 viewports of landing. A
"Join the beta" action reachable at every moment of the tour without scrolling to the end.
State what varies across 24 stops besides the words. Build and test against 24 placeholder
features from the first commit, not 11.

## 4. Missing from the pitch

1. **The signature frame.** One still that could only be this concept. Name it and storyboard it.
2. **The first sixty seconds.** `PRODUCT.md` asks that a working analyst understands the product
   in about a minute. The pitch is nine parts lens to one part product. What does a cold visitor
   know after landing and three scroll gestures?
3. **The rocker's second view.** Kept, per the list. Doing what, at 24 features?
4. **Inspect / enlarge the phone.** Kept or dropped?
5. **Narration.** "An optional control in the tour bar." There is no tour bar defined. Give a
   control inventory with positions: scale, count, previous / next, rocker, Listen, menu.
6. **Header and feature index** at 24 items in groups.
7. **Deep-link entry mid tour.** First paint lands in the tour state with no flash of the landing
   pose. Does a visitor who lands at `/#notes` ever download the 3D?
8. **Late 3D arrival.** If the visitor scrolls before the chunk loads, the canvas may take over
   only at a rest state, never mid handoff.
9. **Fast flick.** Ten features in one gesture: which clips load? Poster during flight, load on
   settle.
10. **The clip swap.** The pitch changes the clip at the moment the phone "snaps sharp". Change
    it at peak blur. On the way back up, does the walkthrough resume or restart? Decide.
11. **Does the phone change size** between hero and tour? "Snaps sharp at full size" implies yes.
12. **Poster parity.** A Cycles render will not match the live three.js materials, and the swap
    will pop. Capture the poster from the three.js scene itself at the landing pose, with alpha,
    at wide and portrait crops.
13. **Type spec.** See section 5.
14. **Screen-reader and tab order.** All features present in the DOM in order, inactive ones
    inert, one live region, a skip link past the tour.

## 5. Smaller things

- **No fake telemetry.** `SUBJECT 0.6 m · f/1.4` is invented data placed in front of forensic
  analysts, on a site whose product rule is "never invent ... for dramatic effect". Every number
  on screen should be an engraving on the modelled lens or a true fact about the page. The axis
  label can carry something real and useful: `FULL WALKTHROUGH · 0:42 / 1:12` on landing,
  `CLIP 07 · NOTES WIZARD` in the tour.
- **Typography and spacing.** This is one of the owner's three complaints and the pitch gives it
  one line ("display 96 to mono 11, 8 px scale, 12-column grid"). I need: every step with size,
  line height and tracking; which columns copy, lens and phone occupy at 1440 and 1280; body
  measure in characters; the longest real title and the longest real label fitted at all three
  viewports; the baseline relationship of kicker, number, title, body, rocker. 96 px does not fit
  the copy column today (680 px measured against 576 px, B2).
- **"Feature number counts on change."** A count from 06 to 07 is not a count. Roll the number
  like an engraved ring passing the index. Then the numeral and the progress ring are one idea.
- **The close "runs backwards".** A rewind is a rerun of something the visitor has just seen. With
  the B1 blocking, the close can be the first time the visitor sees the lens **face on**: turn
  round after the tour and there is the front glass, coatings, name ring, the phone reflected in
  it, wordmark below. Landing shows the back, the handoff shows the inside, the close shows the
  face. End on a mechanical full stop: thumbscrews lock, or the dust cap goes on.
- **Reduced motion.** Twenty-four in-flow articles each with a phone is long and heavy. Consider
  keeping the pinned layout with discrete steps and opacity-only changes under 150 ms, lens as a
  still. State whether video autoplays under reduced motion (the Calibrator makes it manual).
- **A footer wordmark** is the commonest closing move on Mobbin right now (Popcorn, KODE). Fine
  as a floor. It is not the close's idea.
- **Lens markings typeface.** Decide whether engravings are DM Mono (ties to the system) or a
  condensed lens face (truer). Either is defensible. Choose on purpose.

## 6. What would make it markedly better

1. **Three views of one object.** Back on landing, inside for the handoff, face at the close.
2. **The inverted miniature.** Look into the rear of a lens pointed at something and you see the
   scene small, sharp and upside down. Every installer has held a lens up and seen it. As the
   viewer comes onto the axis, the rear element shows the phone's walkthrough tiny and inverted
   (a video texture). Push in: it swells, dissolves at the focal point, and resolves upright as
   the real phone. Optically true, specific to this trade, unreachable from the other two lanes,
   and it needs no refraction of the DOM. This is my candidate for the signature frame. Beat it
   if you can.
3. **The installer's ritual as tour grammar.** Loosen, zoom, focus, lock. Group change: zoom ring
   turns. Feature change: focus ring turns. Settle: the thumbscrew nips up a quarter turn.
   An installer recognises the sequence in motion before reading a word.
4. **Power-on.** A DC iris is closed until the camera powers it. One true beat on load or at the
   close: the iris opens when the lens "gets power".
5. **A real ring you turn** as the progress control (B5, B8).

## 7. Gates before the page build

| Gate | Deliverable | Passes when |
|---|---|---|
| G1 Blocking | Plan-view diagram for landing, mid handoff, tour, close | The thesis sentence is literally true at each stage and no stage needs a pan |
| G2 Composition | Five wireframes at each of three viewports (B2, B9) | Boxes fit with stated pixel budgets. Text-safe and phone-safe zones hold |
| G3 Look-dev | One still of the lens rendered in **three.js**, at the landing pose, on `#09090b` | Passes the cover-the-phone test. At least three separate coloured reflections at different depths. Readable silhouette. Real proportions stated |
| G4 Motion spec | The verb table (B6) with durations, scrub versus trigger, snap or none, and the scroll budget (B10) | Every text state is whole at any stopped scroll position, on paper |

## 8. Mobbin comparisons used

- Apple iPhone 17 Pro, "A big zoom forward": hardware in landscape, cropped off the frame edge,
  stat column beside it. The bar for a cropped macro object beside type.
  https://mobbin.com/sites/sections/61df7634-dd06-4fad-8dc8-dbc626894fdf
- Apple iPhone 17 Pro, focal pill scale (your reference 1). Labels are the content.
  https://mobbin.com/sites/sections/6060aec1-ab3a-4d6f-8cf1-59fb3c991b9a
- Apple iPhone 17 Pro, lens internals in macro. The bar for glass and machined metal on black.
  https://mobbin.com/sites/sections/fc993d91-5276-4680-a1df-a27161f10f2d
- Telepathic Instruments (your reference 2). One object, one label, a great deal of empty ground.
  The lesson is restraint, which the pitch's landing (headline, lens, axis, readout, phone) lacks.
  https://mobbin.com/sites/sections/e19b1448-2e4b-4614-b64d-9f2cda0540c5
- Wispr Flow hero: copy left, phone right, a companion band that runs under the copy and behind
  the phone. A solved version of the B2 problem.
  https://mobbin.com/sites/sections/e25d19b2-bc6f-42fd-82f1-14febeb6d51d
- Titan Intake: a ring used as the feature index, active item at the index mark, neighbours
  dimmed along the arc. Closest real precedent for a ring-shaped progress control with labels.
  https://mobbin.com/sites/sections/997ccdfd-8e26-4f3b-ba9e-423d72ed08c1
- Garden: object on the right, numbered list on the left, active item expanded, others dimmed.
  A calm way to show position among several without a rail.
  https://mobbin.com/sites/sections/38333d73-f428-421e-bfe3-c954e3926136
- AI in Design Report 2026: chapter opener with a large numeral, title and "in this chapter"
  list. The pattern your group opener wants.
  https://mobbin.com/sites/sections/bde9e82a-b11e-446f-9858-76c20256b468
- Linear: `1.0 Intake`, `3.0 Build` group numbering in mono above a two-line title.
  https://mobbin.com/sites/sections/11fa0cf7-8a9c-41f1-b38f-66918fac01f4
- Popcorn and KODE Immersive: wordmark footers. https://mobbin.com/sites/sections/0a3bd95b-7f84-40d7-a953-ff810697f798
  and https://mobbin.com/sites/sections/6804358a-2a64-40d2-a123-cf6321dc0aa5

## 9. Hardware notes

Confirmed from published specifications (Tamron 13VG2812ASII and its -SQ variant, a Rainbow DC-iris
varifocal sheet, Tamron's FAQ):

- 2.8-12 mm, F/1.4, CS mount, 1/3 in format, about 71 g. Focus and zoom are "manual with lock"
  (the thumbscrews). Minimum object distance 0.3 m.
- Iris range is given as F1.4 to F360 "with ND spot filter", or "F/1.4 to closed".
- The iris is closed at rest and opens when the camera supplies power down the cable.
- 4-pin connector: Drive+, Drive−, and a damping or brake pair.

Sources: https://tamron-americas.com/lens/13vg2812asii-sq ·
https://www.tamron-usa.com/IO/IndOp/prod/13vg2812asIIsq.html ·
https://www.bhphotovideo.com/c/product/725535-REG/Tamron_13VM2812ASII_13VM2812ASII_CCTV_Lens_2_8_12.html ·
https://www.adiglobal.cz/iiWWW/docs.nsf/all/D8240742D98422BAC125759F005056D7/$FILE/kl_l163vdc4p_rev22_en.pdf ·
https://ipvm.com/reports/lens-iris-tutorial

Not confirmed by me, for you to verify: iris blade count and aperture shape (B3), the exact ring
legends on the reference lens you choose.

## 10. Demand ledger (I will check each of these in later rounds)

| ID | Demand | Dimension |
|---|---|---|
| D1 | One coherent optical story. The lens stays aimed at the phone. The viewer moves, the lens does not pan. Plan-view blocking delivered | 2, 8 |
| D2 | Landing, handoff, feature, opener and close wireframes at three viewports with pixel budgets. Lens never in front of the phone screen on landing. Text-safe zone holds | 2, 4, 6 |
| D3 | three.js look-dev still passes the cover-the-phone test. Real proportions. Two of three tells in every rest pose. Iris modelled from a teardown. Focal steps 2.8/4/6/8/12. `1:1.4` notation | 1 |
| D4 | Glass strategy chosen with the transmission limits in mind. Stacked coloured reflections visible in the live render. No grey haze over the phone | 1, 7 |
| D5 | The lens is present through the tour. The progress control is the real focus ring and visibly turns | 3, 8 |
| D6 | One job per optical verb. Feature change is a small rack focus, not a zoom-through. Text is triggered, not scrubbed. No snap that pulls the visitor backwards | 3, 5 |
| D7 | Group opener rest frame shows the phone | 3, and fixed point 2 |
| D8 | The ring is not a rail. Feature names at the index. Grouped full index. Plain-language group labels first, lens units second | 3, 5, 8 |
| D9 | Mobile designed with numbers: phone legible or enlargeable, walkthrough visible on landing, thumb control clear of the home indicator, GPU budget stated | 6, 7 |
| D10 | Scroll budget under 20 viewports at 24 features. First feature within 1.5 viewports. Persistent beta action. Built against 24 from the start | 5 |
| D11 | Signature frame named and storyboarded | 8 |
| D12 | No invented readouts. Every number is an engraving or a true page fact | 4, and `PRODUCT.md` |
| D13 | Full type and grid spec with longest-string fits | 4 |
| D14 | Clip swap at peak blur. Late-3D and deep-link entry rules. Poster captured from three.js | 2, 6, 7 |
| D15 | Close shows something new (the face), not a rewind | 5, 8 |
| D16 | Rocker, inspect mode, narration, header index, reduced-motion video behaviour all specified | 6 |

What a 9 will take, so there is no surprise later: the landing frame passes both cover tests;
every scrub position of the handoff is a composed frame in both directions; I can stop the wheel
anywhere in 24 features and read whole type beside a visible phone; the tour at feature 19 does
not feel like feature 4 again; 390x844 looks like it was designed first; and there is one frame
nobody could mistake for housing, playback or a template.
