# DVREN site · Concepts v2 · status board

Started 2026-12-23 (UTC). Kept current by the orchestrator session
([open](https://claude.ai/code/session_01AVtA1hhCsrGKRn5JpBy5Jd)). The full brief every concept
session received is [`BRIEF.md`](./BRIEF.md) in this folder.

## Owner verdict, 02:45 UTC 2026-12-24: read this first

The owner viewed all three live previews on a real device and rejected them. The checker scores
below were given on still frames and a software-rendered desktop browser. They do not measure how
the pages feel in the hand and should not be read as quality. The owner's words, condensed:

- "Everything that's been uploaded to Vercel is janky garbage." None of the three is smooth.
- Glass: "That dome camera looks like shit. It spins randomly."
- Playback: the bullet camera "assembles behind the phone and then the IR lens just rotates
  weirdly as you scroll and it's behind the phone", pulling attention away from the phone.
- The phone: "most of the phones are just flat". The owner liked the phone in the original
  Calibrator, which had movement. The brief did not protect that and should have.
- The walkthrough footage misrepresents the product: it shows notes being typed by hand. In the
  app the bullet notes are generated as the officer fills out the wizard; typing is only for
  editing them.
- "I don't get what this whole thing was."

The owner's instruction: let the sessions finish, spend nothing more on redirecting them, and hand
the branches to another reviewer ("Astra") afterwards. The orchestrator sent no further direction
after this point.

What went wrong in the setup, for whoever picks this up:
- The lanes put a large 3D camera in the hero and the tour, where it competes with the phone the
  page exists to show.
- Nobody tested motion on a real phone. The brief told sessions that frame rates in the container
  "mean nothing" and offered no substitute, so smoothness was never a gate.
- "Keep the phone on the right" was carried over, but the Calibrator phone's own movement was not
  named as something to keep.
- The capture brief listed screens to visit and never stated how notes are produced, so the
  script typed them.

## What is running

| Worker | Branch | Session | State |
|---|---|---|---|
| Concept **Glass** | `concept/glass` | [open](https://claude.ai/code/session_01AVtA1h7iFDm3AcRAokMuRe) | **stopped and archived** at `adcb5e6`. Last completed round: 5, REVISE (9 9 8 9 9 7 9 8). Never approved |
| Concept **Housing** | `concept/housing` | [open](https://claude.ai/code/session_01AVtA1j24yp2NFucmAbuvMH) | **stopped and archived** at `66f1e54`. Last completed round: 6, REVISE (9 9 9 8 9 7 9 9). Never approved; the round 6 layout fixes in the final commit were not judged |
| Concept **Playback** | `concept/playback` | [open](https://claude.ai/code/session_01AVtA1ibSPh5MNbQPwnL1KB) | **stopped and archived** at `110092c`. Last completed round: 3, REVISE (8 7 7 8 7 7 8 7). Never approved; committed previews show the earlier build `1e4e927` |
| App walkthrough capture | `assets/app-walkthrough` | [open](https://claude.ai/code/session_01AVtA1mAVJPNK8dHY92fGzd) | done and idle, not archived. Real-app footage at `cf0b5c5` (720 px defaults, 1080 masters under `hd/`). The owner will send screens and notes for a corrected walkthrough |
| Feature catalog from the app repo | this branch, `docs/concepts/v2/feature-catalog.*` | ran inside the orchestrator | done: 23 features in 5 groups |

`concept/calibrator` is the base for all of them and is not touched. This branch
(`claude/magical-cori-n1ga02`) carries only shared documents.

## Live previews

Public, stable, in the owner's Vercel account (team `recon222s-projects`), one project per concept,
each a production deployment of its concept branch:

| Concept | URL | Vercel project |
|---|---|---|
| Housing | https://dvren-concept-housing.vercel.app | `dvren-concept-housing` |
| Glass | https://dvren-concept-glass.vercel.app | `dvren-concept-glass` |
| Playback | https://dvren-concept-playback.vercel.app | `dvren-concept-playback` |

The projects are linked to the GitHub repository with automatic preview builds turned off, so a
push does not rebuild them. The orchestrator redeploys a concept after it pushes, with the Vercel
connector (`create_deployment`, `gitSource` ref `concept/<slug>`, target production). The Mapbox
token is a project environment variable. To make a project follow its branch on its own, set
Settings, Environments, Production, Branch Tracking to `concept/<slug>` in the Vercel dashboard.

## The three lanes

All three keep the Calibrator's type and feel, dark only, the phone on the right through the
feature tour, the walkthrough video on landing and a clip per feature after that. All three
replace the dial artwork with a real 3D CCTV lens (three.js, modelled in Blender) and drop the
clock digits. They differ on purpose:

| | Glass | Housing | Playback |
|---|---|---|---|
| The object | A dome camera in macro: the bubble, and inside it the lens on its gimbal ringed by IR LEDs | A ceiling turret camera as a character: eyeball, IR ring, mount | A whole bullet camera taken apart: sunshield, IR LED board, lens, sensor, housing, bracket |
| Lens to phone | Optical. Through the bubble, between the LEDs and into the lens. The phone is what the lens resolves | Behavioural. The camera pans and tilts to find and watch the phone, IR switches on | Mechanical. The stack assembles on scroll and the image plane becomes the phone screen |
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
- 23:54 UTC, Housing first pass pushed (`e0ce0d4`). Flagged a dev badge baked into its posters
  and messy lens glass; it has since fixed the glass and moved the tour onto the catalog.
- 23:55 UTC, Playback pitch, "The Teardown": the lens in nine parts on an axis that ends at the
  phone, rebuilt one part per chapter, with a playback rail for progress.
- 00:08 UTC: committing the Mapbox token is blocked by GitHub push protection. Only the owner can
  allow it. All sessions told not to commit it. The owner has the unblock link.
- 00:10 UTC, Glass first pass pushed (`9131727`).
- Owner feedback on the Glass lens: "That lens just looks like another camera lens. It needs to
  be more CCTV focussed." The lane had steered Glass and Playback to a bare varifocal lens. Both
  redirected: Glass to a dome camera seen through its bubble, Playback to an exploded bullet
  camera. Housing's turret already reads as CCTV and is unchanged. Brief updated to match.
- 00:18 UTC, Glass repitch: vandal dome camera in macro, the phone reflected in the bubble, the
  viewer travels through the bubble and between the LEDs into the lens.
- 00:24 UTC, Housing checker round 1: REVISE, scores 6 6 5 6 6 4 7 7. Top demand: the scroll
  fights the hand.
- 00:27 UTC, Playback repitch: a bullet camera in 16 parts, the phone at the image plane, the
  assembled camera on its bracket as the finished state.
- 00:29 UTC, owner instruction: every concept spawns a research agent to collect 25 to 40 real
  photos of its camera type, remodels against them, and its checker scores the render side by
  side with the photos. Photos stay out of the repository; source links are committed.
- 00:30 UTC: owner asked for Vercel previews. The orchestrator deploys them from its own
  container with the Vercel CLI, one project per concept (`dvren-concept-<slug>`), with the
  Mapbox token as a build variable. Waiting on the owner to confirm the sign-in.
- 00:40 to 02:07 UTC: temporary Vercel previews (`*.tmp.now`) deployed with the CLI for each
  concept as it pushed. The owner claimed four of them; those projects are superseded.
- 00:48 UTC, capture: `/demo` footage pushed. 00:59 UTC: the real React Native app builds for web
  and runs in headless Chromium; a full re-record from the real UI is under way.
- 01:00 to 02:03 UTC: Housing rounds 2 to 4, Glass round 2 on the dome, Playback round 2 on the
  bullet camera. Every concept collected 40 reference photos and rebuilt its camera against them.
  All three reworked their landing after the orchestrator found them near-identical to the
  Calibrator's.
- 02:14 UTC: the owner connected Vercel. Three projects created in their account and each concept
  deployed to a stable public URL (table above). The owner has links to delete the four claimed
  temporary projects (`racing-gorge-862ck84`, `rapid-orion-temjpid`, `quick-jade-7ch2h6o`,
  `prompt-drizzle-tuev6fx`).
- 03:23 UTC: on the owner's instruction the three concept sessions were stopped and archived.
  None reached checker approval. Final commits: Glass `adcb5e6`, Housing `66f1e54`, Playback
  `110092c`. The Vercel projects still serve earlier builds (Glass `079806e`, Housing `50a9cfd`,
  Playback `1e4e927`) and were not redeployed. The walkthrough is to be re-recorded later from the
  owner's own screens and notes: every wizard step in order, notes generated and never typed.
