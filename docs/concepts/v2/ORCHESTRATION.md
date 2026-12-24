# DVREN site · Concepts v2 · status board

Started 2026-12-23 (UTC). Kept current by the orchestrator session
([open](https://claude.ai/code/session_01AVtA1hhCsrGKRn5JpBy5Jd)). The full brief every concept
session received is [`BRIEF.md`](./BRIEF.md) in this folder.

## What is running

| Worker | Branch | Session | State |
|---|---|---|---|
| Concept **Glass** | `concept/glass` | [open](https://claude.ai/code/session_01AVtA1h7iFDm3AcRAokMuRe) | pitched **"The Varifocal"**, round 0 passed with changes, building |
| Concept **Housing** | `concept/housing` | [open](https://claude.ai/code/session_01AVtA1j24yp2NFucmAbuvMH) | pitched **"The Watch"**, round 0 passed with 13 demands, building |
| Concept **Playback** | `concept/playback` | [open](https://claude.ai/code/session_01AVtA1ibSPh5MNbQPwnL1KB) | checker sent its round 0 pitch back for revision, reworking, no pitch sent yet |
| App walkthrough capture | `assets/app-walkthrough` | [open](https://claude.ai/code/session_01AVtA1mAVJPNK8dHY92fGzd) | mapping the `/demo` screens and scripting the walkthrough |
| Feature catalog from the app repo | this branch, `docs/concepts/v2/feature-catalog.*` | ran inside the orchestrator | done: 23 features in 5 groups |

`concept/calibrator` is the base for all of them and is not touched. This branch
(`claude/magical-cori-n1ga02`) carries only shared documents.

## The three lanes

All three keep the Calibrator's type and feel, dark only, the phone on the right through the
feature tour, the walkthrough video on landing and a clip per feature after that. All three
replace the dial artwork with a real 3D CCTV lens (three.js, modelled in Blender) and drop the
clock digits. They differ on purpose:

| | Glass | Housing | Playback |
|---|---|---|---|
| The object | The optic itself, in macro: stacked glass, coatings, iris, engraved rings | The whole camera as a character: body, IR ring, dome or front glass, mount | The lens taken apart: an exploded stack ending at the sensor |
| Lens to phone | Optical. Focus pull, iris, a dolly through glass. The phone is what the lens resolves | Behavioural. The camera pans and tilts to find and watch the phone, IR switches on | Mechanical. The stack assembles on scroll and the image plane becomes the phone screen |
| Feature tour motion | Depth and focus, focal distance as progress | Tracking marks, channels, a multi-view overview of every feature | A playback rail with a playhead, acts and chapters, scrub and jump |
| Mobbin starting point | Premium hardware and editorial dark product pages | Technical dark pages, bento and grid overviews | Scroll-told tours, timelines, steppers, indexed lists |

Each session does its own Mobbin research and records the references with links in
`docs/concepts/<slug>/references.md` on its branch.

## How quality is enforced

Each concept session runs its own checker on Fable at xhigh effort, kept for every round. The
checker runs the site itself, captures frames through the whole scroll at desktop, laptop and
phone sizes, and scores eight dimensions from 1 to 10. Approval needs 9 or better on all eight,
cannot be given before round 3, and the loop stops at approval or round 8. Round files land in
`docs/concepts/<slug>/checker/` on each branch.

## How to review a concept

Each branch will carry `docs/concepts/<slug>/CONCEPT.md` and a `preview/` folder with stills and
one continuous scroll capture, so it can be judged without running anything. To run one:
`git switch concept/<slug> && pnpm install --frozen-lockfile && pnpm dev`.

## Footage

The capture session records from the site's `/demo` first (certain), then tries to render the
real app's screens in a headless browser from the React Native source, which the owner asked for.
The app repository is read-only for it. No Android emulator or iOS simulator can run in these
containers, so the real-UI route is react-native-web with native modules stubbed; the plan on
branch `docs/real-app-web-plan` is its starting point. Its `EDL.md` will say which clip came from
which source.

## Log

- 23:20 UTC: brief pushed, four sessions created, catalog survey started. Headless Blender 5.3.1
  verified in this environment (`pip install bpy`, glTF export works).
- 23:21 to 23:26 UTC: all four sessions kicked off. Mobbin works in every concept session.
  Capture rig: stepped-clock Playwright at 3x scale, 1206x2622 at 30 fps.
- The owner supplied a public Mapbox token and asked for it to be committed so every branch works
  on checkout. Each session adds a root `.env` with `NEXT_PUBLIC_MAPBOX_TOKEN`.
- Feature catalog landed: 23 features in 5 groups, read from the app at `d328dacc`. All 11 old
  slugs kept. Twelve new entries. The notes file lists site claims that are no longer true and
  questions for the owner (cloud sync, defaults for encryption and app lock, import limits).
- 23:38 UTC, Housing pitch, "The Watch": a motorised ceiling turret camera hangs from the header
  line between copy and phone. It only pans and tilts and always looks at the visitor, what they
  read, or the phone. Scroll turns it to the phone and lights the IR ring; that state holds for
  the tour. Every feature is a channel; group openers split the phone into a multi-view.
- 23:40 UTC, Glass pitch, "The Varifocal": a 2.8-12 mm CS-mount varifocal lens, seen from behind,
  aimed at the phone. The viewer travels through the glass and iris and out at the phone. Focus
  ring changes feature and is the progress control, zoom ring changes group, iris settles a clip.
- 23:47 UTC check-in: all four sessions working. No overlap between the two pitches received.
