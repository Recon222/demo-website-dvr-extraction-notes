# DVREN site · Concepts v2 · shared brief

Three sessions build three independent homepage concepts from the same base. This file is the
whole brief. Every concept session gets the same text plus one lane (section 8). Read it all
before you touch anything, then read `docs/showcase.md`, `PRODUCT.md`, `DESIGN.md` and the code
under `components/showcase/`.

- Base: `concept/calibrator` @ `51fe210` ("The Calibrator"). **Never push to it, or to `master`.**
- Your branch: the one your session was given (`concept/glass`, `concept/housing` or
  `concept/playback`). Push there and nowhere else. No pull request.
- Shared material (this brief, the feature catalog when it lands): branch
  `claude/magical-cori-n1ga02`, folder `docs/concepts/v2/`. Read-only for you.
- Orchestrator session: `session_01AVtA1hhCsrGKRn5JpBy5Jd`. Section 12 says how to report.

## 1. What the owner said

The owner has seen three iterations of this site. The Calibrator is the favourite and the other
two (`concept/field-guide`, `concept/night-shift`) are out. Do not drift toward either. In the
owner's words, condensed:

- Keep the phone on the right while the features scroll by.
- Typography, spacing and the overall flow can be better. Mobbin is now available: use it.
- The feature text must not be static text scrolling past the phone. Give the scroll real motion.
- The lens animation is the best idea on the page, but it does not read as a CCTV lens. Rethink
  it and build it in three.js, modelled in Blender, and make it outstanding. Keep the concept.
- The clock digits that travel from the centre of the lens onto the phone screen are scrapped.
  The opening screen will not be the time screen and will not show those times.
- Keep the type and feel of this branch. Dark mode only.
- On landing, the phone beside the hero plays one full walkthrough video of the app. When the
  visitor scrolls into the features, the per-feature clips take over.
- The feature list is old. Many more features are coming. Placeholder copy is fine for now.
- Professional and slick. The owner wants three options that each could ship.

## 2. Fixed for all three concepts

1. Dark only. No light scheme, no scheme switch.
2. Desktop and laptop: the phone sits on the right and stays there through the whole feature
   tour. It never jumps sides.
3. Landing state: hero copy on the left, the phone on the right playing the full walkthrough
   (muted, looping, inline). Scrolling into the tour swaps to the clip for each feature.
4. A real 3D CCTV lens or camera, rendered with three.js (React Three Fiber and drei are already
   installed), modelled in Blender. It must lead into the phone: the lens-to-phone handoff is the
   concept the owner loves. How the lens shares the landing frame with the phone is the main
   design problem of your concept (an opening beat on load, the thing the phone sits in front of,
   a companion object, the thing the scroll travels through). Solve it on purpose.
5. No clock readouts in the hero or in the handoff. Remove the `DVR time` / `Actual time` face and
   the "Preview / Two minutes ahead" beat that depends on it. Time offset stays as an ordinary
   feature in the tour.
6. The feature text is choreographed to the scroll (section 5).
7. The Calibrator's type and feel, kept recognisable: DM Sans and DM Mono from
   `public/showcase/fonts`, near-black ground (`#09090b`), chalk text (`#fafafa`), muted
   `#c5c5c7`, one orange accent (`#ff812f`), mono uppercase kickers with wide tracking, short
   two-line headlines, machined-instrument materiality (knurling, tick marks, brushed metal),
   rocker-style keys. You may build a fuller type scale and spacing scale on top. Someone who
   liked the Calibrator must recognise this as the same product on first sight.
8. Catalog-driven. The tour must hold up at 24 features in 4 or 5 groups without fatigue, and at
   today's 11. No layout that only works for a fixed count.
9. Existing routes keep working: `/demo`, `/beta`, `/roadmap`, `/privacy`, `/features`. Marketing
   code never imports from `@/features/demo`.
10. Mobile is designed, not left over. The phone-on-the-right rule is for wide screens; below
    that choose a layout deliberately and make it good.
11. `prefers-reduced-motion` gets a complete, good-looking static experience. No WebGL required
    to read the page: if WebGL is missing or the context is lost, a poster render stands in.

## 3. Open for you to change

Everything else. Layout, grid, type scale, section order, the header, the feature index, the
progress control, the rocker, the closing section, the narration UI. Rewrite `components/showcase`
as far as your concept needs. Narration (the Listen control and `public/showcase/audio`) may stay,
change shape or step back, but a feature with no audio must degrade cleanly, and nothing may break
silently.

## 4. The lens

- It has to read as CCTV in half a second, to someone who has never installed a camera. A bare
  interchangeable lens does not: the owner saw one and said "that just looks like another camera
  lens". The cues everyone knows must be in frame: the IR LED ring around the lens, a dome bubble
  or a front window, a turret, dome or bullet housing, a sunshield, a mount. Study real hardware
  before modelling, and get the detail right for the people who do install cameras: gimbals,
  IR-cut filters, light sensors, coating colours, engraved markings.
- Author it in Blender, headless, from a Python script that is committed, so the model can be
  regenerated and changed. Verified in this environment:
  `python3 -m venv .venv-bpy && .venv-bpy/bin/pip install bpy` (Blender 5.3.1 as a module, about
  1.1 GB, keep the venv out of git), then `bpy.ops.export_scene.gltf(filepath=...)`. Bake what
  needs baking (ambient occlusion, normal detail for knurling and engraving) rather than shipping
  dense geometry. If you render stills in Cycles for posters, CPU only, keep samples modest.
- Ship a compressed GLB (see the `threejs-asset-pipeline` skill: gltf-transform, meshopt or
  Draco, KTX2 or WebP textures). Budget: about 1.5 MB of model and textures over the wire, about
  150k triangles, one environment map. State your actual numbers in `CONCEPT.md`.
- Materials and light carry it: physical glass with coating tint, anisotropic or brushed metal,
  a real environment for reflections, restrained bloom. Tone mapping and colour space set
  correctly. No plastic-looking default PBR.
- Scroll drives it. The handoff must scrub cleanly in both directions, at any speed, with no dead
  frames and no pop-in. Render on demand when nothing moves.
- Load it lazily. The hero text and the phone paint first; the 3D chunk never blocks them. A
  poster of the same shot covers the gap, with no layout shift when the canvas takes over.
- The repo vendors skills for this work: `threejs-*` and `gsap-*` under `.claude/skills/`. Read
  the ones you use before writing the code. Look up current three.js, R3F, drei and GSAP APIs
  with Context7 rather than from memory.

## 5. The feature tour

- The phone is pinned on the right and its clip changes with the active feature. Clip changes are
  crossfades or a designed transition, never a hard cut to black.
- The left column is choreographed: enter, hold, exit states tied to scroll progress. Type that
  reveals by line, numbers that count, rules that draw, a progress control that tells the visitor
  where they are among many features and lets them jump. Motion has to help reading. Text must be
  fully readable at rest and never mid-animation when the visitor stops scrolling.
- Groups: the catalog will arrive in groups that follow the job ("From request to report").
  Use them for pacing: a group opener is a chance for a bigger moment.
- Deep links keep working (`/#<slug>`), keyboard navigation keeps working, focus order is sane.
- GSAP ScrollTrigger and `motion` are both installed. Pick one scroll engine and stay on it.

## 6. Video contract

- Hero: `public/showcase/screens/walkthrough.mp4`, poster `walkthrough.webp`.
- Per feature: `public/showcase/screens/<slug>.mp4`, poster `<slug>.webp` (the lookup in
  `components/showcase/recordings.ts` already resolves these, then falls back to
  `public/showcase/samples/`).
- A separate session is capturing the walkthrough and the clips. They land on branch
  `assets/app-walkthrough`; the orchestrator will message you when they do. Until then, build
  against the three samples in `public/showcase/samples/` and the posters, and make a stand-in
  walkthrough by joining the samples with ffmpeg. Do not block on the real clips.
- Videos are portrait, silent H.264, full app screen, no device frame baked in. Your phone frame
  wraps them. `*.mp4` is git-ignored: commit a stand-in deliberately with `git add -f <path>`.
- Preload with care: only the active clip and the next one. Pause what is off screen.

## 7. Features and copy

- A catalog session is reading the app repository now. Its output lands on the shared branch as
  `docs/concepts/v2/feature-catalog.json` (groups, slugs, labels, two-line titles, body copy,
  short copy) with notes in `feature-catalog.md`. Expect 18 to 24 features. Until it lands, use
  `components/showcase/chapters.ts` and pad with clearly marked placeholders to test at 24.
- Pull shared material with
  `git fetch origin claude/magical-cori-n1ga02 && git checkout FETCH_HEAD -- docs/concepts/v2/`.
- Copy voice, where you write any: plain, concrete, short. What the officer does and what they
  get. No hype words, no em dashes.

## 8. Lanes: how the three stay different

Same brief, three lanes. Your lane fixes your starting point on four axes. Inside it the concept
is yours: research it, name it, push it. Stay out of the other two lanes' signature moves.

| | `concept/glass` | `concept/housing` | `concept/playback` |
|---|---|---|---|
| The object | A dome camera in macro: the bubble, the trim ring, and inside it the lens module on its gimbal ringed by the IR LED board | A ceiling turret camera as a character: eyeball, IR LED ring, lock ring, mount | A whole bullet camera taken apart on its axis: sunshield, front window, IR LED board, lens, IR-cut switcher, sensor board, housing tube, bracket |
| The handoff | Optical: through the bubble, between the LEDs and into the lens. The phone is what the lens resolves | Behavioural: the camera pans and tilts to find and watch the phone. IR switches on. The phone is what it is pointed at | Mechanical: the stack assembles as you scroll, and the image plane becomes the phone screen |
| Tour motion | Depth: focus and defocus, focal distance as progress | Tracking: framing marks lock onto what you read, channels, a multi-view overview of all features | Sequence: a playback rail with a playhead, acts and chapters, scrub and jump |
| Mobbin starting point | Premium hardware and product storytelling pages, editorial dark landing pages | Technical and developer-tool dark pages, bento and grid overviews, security and hardware brands | Scroll-told product tours, timelines, steppers, long indexed lists |

The object row was changed on 2026-12-24 after the owner rejected a bare varifocal lens as not
CCTV enough. Glass and Playback were redirected by message.

The lane is a starting constraint, not a script. If your research finds a stronger idea inside
your lane, take it. If it pulls you into another lane's column, do not follow it.

## 9. Mobbin research

- Do your own research. Do not ask the orchestrator or the other sessions what they found.
- Use the Mobbin skills and tools in your session (`mobbin:best-practices`, `mobbin:search`,
  `search_sections`, `search_screens` and `search_flows` with `platform: "web"`). Search for one
  thing at a time: hero sections, sticky-media feature tours, feature indexes, progress and
  chapter navigation, footers and closing calls to action, type-led dark pages.
- Run at least a dozen distinct searches before you fix the layout, and look at the images, not
  the metadata. You are collecting patterns from many sites, not copying one.
- Record what shaped the design in `docs/concepts/<your-slug>/references.md`: the Mobbin link,
  what you took from it, and where it shows up in your build. Ten to twenty entries.
- If the Mobbin tools are missing from your session, say so in your first report and carry on
  with the code reading. The orchestrator will send a reference pack.

## 10. The checker

The owner asked for this specifically: each concept session runs its own checker, on Fable at
xhigh effort, whose job is to keep saying "you can do this better" until the work earns approval.

- Spawn one fresh agent with the Agent tool: `model: "fable"`, `effort: "xhigh"`,
  `subagent_type: "general-purpose"`. Not a fork: it must not inherit your view of the work.
  Keep the same checker for every round (continue it with SendMessage) so it remembers what it
  asked for and judges whether it got it.
- It is a design and experience challenger, not a code reviewer. Give it this brief, your lane,
  your branch and how to run the site. Do not give it your opinion of the work.
- It looks for itself. It runs the site, drives it with Playwright, captures frames through the
  whole scroll at 1440x900, 1280x720 and 390x844, reads those frames, checks reduced motion and
  the no-WebGL fallback, reads the console, and compares against the best of what Mobbin shows.
- Round 0 comes before you build: the checker attacks your written pitch. Changing direction is
  cheap then.
- Every later round it writes `docs/concepts/<your-slug>/checker/round-<N>.md` and replies to you
  in fifteen lines or fewer: a verdict (REJECT, REVISE or APPROVE), a 1 to 10 score for each
  dimension below, and its five highest-impact demands, each tied to a frame it captured.
- Dimensions: (1) the lens reads as CCTV and looks real, (2) the lens-to-phone handoff,
  (3) tour choreography, (4) typography and spacing, (5) flow and pacing at 24 features,
  (6) craft: alignment, states, focus, loading, mobile, reduced motion, (7) performance and
  robustness, (8) distinctiveness: a signature moment, not a template, not a sibling concept.
- APPROVE needs every dimension at 9 or higher and no open blocker. It cannot be given before
  round 3. Stop at approval or after round 8, whichever comes first. If you hit the cap, say so
  and list what is still short. Do not report an approval you did not get.
- The owner's fixed points in section 2 outrank the checker's taste. Where the checker is wrong
  on a fact, refute it with evidence. Otherwise do the work it asks for.

## 11. Verification and what to commit

- Package manager is pnpm. `pnpm build`, `pnpm lint`, `pnpm typecheck` and `pnpm test` pass before
  every push. Tests under `components/showcase` pin the current behaviour: when you replace the
  behaviour, replace the test with one that pins the new behaviour. Do not delete coverage and do
  not skip tests.
- Headless Chromium is installed (`require('playwright')`). WebGL in the container is software
  rendered: launch with `--enable-unsafe-swiftshader --use-angle=swiftshader --ignore-gpu-blocklist`
  if the canvas is blank. Frame rates measured there mean nothing. Report draw calls, triangles,
  texture memory, transferred bytes and long tasks instead.
- No console errors or warnings on load or through the scroll.
- The repo's git hook refuses `git stash`, blanket staging (`git add -A`, `git add .`,
  `git commit -a`) and blanket discards. Stage by path.
- Commits are granular, `type(scope): description`, with the why in the body. Each ends with the
  attribution lines your session is configured with. Push after each milestone.
- Comments describe the code as it is and why, never its history.
- On your branch, under `docs/concepts/<your-slug>/`:
  - `CONCEPT.md`: name, one-paragraph thesis, how the lens shares the landing with the phone,
    the handoff, the tour, what changed from the Calibrator, asset and performance numbers,
    known gaps, how to run it.
  - `references.md` (section 9) and `checker/round-<N>.md` (section 10).
  - `preview/`: stills of the key states at 1440x900 and 390x844, and one continuous scroll
    capture of the whole page as MP4 under 15 MB (`git add -f`), so the owner can judge it
    without running anything.

## 12. Reporting to the orchestrator

Use `send_message` to `session_01AVtA1hhCsrGKRn5JpBy5Jd`. Eight lines or fewer per message,
starting with your slug in brackets. Send and keep working: never wait for a reply. Long material
goes in files on your branch, and the message carries the path.

1. `[slug] kickoff`: Mobbin tools present or not, Blender installed or not, anything blocking.
2. `[slug] pitch`: concept name, one-sentence thesis, the object, the handoff, the tour motion,
   the three references that shaped it most. Send it when round 0 with the checker is done.
3. `[slug] first pass`: commit, what works, where the preview files are.
4. `[slug] round N`: verdict, the eight scores on one line, the top demand.
5. `[slug] final`: approved in round N or capped, what is short, the commit.
6. `[slug] blocked`: only for something you cannot work around.

The orchestrator may send you a course correction if two pitches collide. Treat its messages as
direction from the owner's side. Do not stop at the first pass: the job is finished at checker
approval or the round cap, with everything pushed.
