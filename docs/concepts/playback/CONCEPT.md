# The Teardown · concept/playback

## Thesis

A CCTV varifocal lens lies taken apart on its optical axis, and the axis ends in the phone: the
phone is the image plane. Scrolling puts the lens back together around the phone, a part moving
on every chapter, while a playback rail along the bottom shows where the visitor is in the
recording of the job, from request to report. The parts are the acts. At the end the lens is
whole and rests on the same diagonal it started on.

## How the lens shares the landing frame with the phone

The axis runs out of the middle of the phone's screen toward the visitor, down and to the left.
The sensor board sits behind the phone, each part further out is nearer and larger, and the
front of the lens is in the lower left under the hero copy. The stack uses the depth in front
of the page instead of the narrow gap between copy and phone. The phone plays the walkthrough
the whole time.

On load the lens is whole for a moment, then takes itself apart along the axis and rests. After
that it draws only when the scroll moves.

The parts are dealt to the acts from the sensor outward, and each group carries its act's number
and name as a link that jumps to that act. The stack is the table of contents.

## The handoff

Scrubbed by the scroll, both ways:

1. Hero copy leaves. The lens swings off its diagonal onto the phone's own axis while the stack
   closes up, until the visitor is looking down the barrel and the parts are rings around the
   phone, the engraved bezel reading round the screen. This is the Calibrator's dial re-formed
   as a real lens.
2. As it comes onto the axis the IR-cut carrier slides across the phone's screen: a cyan pane
   crosses the display and the first chapter's clip is behind it.
3. The first act's parts seat, the act opener arrives and the rail rises.

## The tour

- Acts and chapters come from `components/showcase/catalog.ts`. Nothing is laid out for a fixed
  count: `/` shows 24 chapters in 5 acts (13 of them marked "Draft copy" until the shared catalog
  lands), `/?features=final` shows today's 11 from the same code.
- About 15 screens at 24 chapters, pinned by a test (`timeline.test.ts`).
- The phone is pinned on the right. Screens crossfade; the outgoing one is removed only once it
  is covered.
- The lens and the playhead are scrubbed. Copy and screens are triggered when the stop being
  read changes and then finish on their own, so copy is at rest wherever the visitor stops and
  nothing snaps the page.
- Three tiers of entrance: the act opener (one large word, a summary, the act's chapters as jump
  links, the lens tilting off-axis), the first chapter of an act (full line-by-line reveal), and
  later chapters (a quicker change-over).
- A part advances on every chapter, and the zoom and focus rings click round one detent per stop
  in opposite directions.
- A large ghost numeral behind the copy rolls like a tape counter.
- Playback rail: a segment per act, a tick per chapter, a boxed playhead, a readout
  (`Act 02 · 07 / 24`). Drag to scrub, hover a tick for the chapter's name and poster, arrow keys
  when focused, Home, End, Page Up and Down for acts. Play runs the tour and any scroll input
  takes control back. The rocker is previous and next. Index opens every chapter on one sheet.
- Left and right arrow keys step through the page from anywhere. `/#<slug>` lands on any act or
  chapter, `/#features` on the first act.
- Closing: the phone stays and the whole lens rests on the landing's diagonal, assembled.

## Mobile

Copy in the top half, the phone in the lower right, the same diagonal coming out of the phone to
the lower left, rings around the phone in the tour. The phone does not move between landing and
tour. The rail becomes a transport bar: play, rocker, track, index.

## Reduced motion, no WebGL

Under `prefers-reduced-motion` the page is a plain document: stops in flow, a sticky phone that
swaps posters (each chapter carries its own still on small screens), no video autoplay, no
canvas. Seven rendered stills of the lens (`public/showcase/lens/still-*.webp`), one per stage of
assembly plus the finished lens, stand in for the 3D scene there, before the 3D chunk has drawn,
without WebGL and after a lost context. They sit in boxes framed on the phone, so nothing shifts
when the canvas takes over.

## What changed from the Calibrator

Kept: DM Sans and DM Mono, the palette, mono kickers with wide tracking, two-line headlines,
machined keys, the rocker, the phone in front of a dial. Removed: the clock faces, the travelling
digits and the "two minutes ahead" beat (time offset is an ordinary chapter). Changed: the dial is
a real lens in 3D; the side dots are a playback rail; the feature list is acts and chapters on a
pinned stage; a fuller type and spacing scale (below).

Narration steps back. Audio exists for eleven of the old slugs only, so a Listen control would
be silent on most of a 24-chapter tour. The files stay in `public/showcase/audio`. The
tap-to-enlarge phone and the two-view rocker per feature are also gone: the shared catalog has
one screen per feature.

### Type and spacing

| Token | Use | Value |
|---|---|---|
| `--t-display` | Hero headline | `clamp(2.6rem, 5.5vw, 6rem)`, 700, -0.046em, 0.96 |
| `--t-act` | Act word | `clamp(4rem, 9.4vw, 10.5rem)`, 700, -0.06em, 0.9 |
| `--t-head` | Chapter headline | `clamp(2.4rem, 4.7vw, 5.2rem)`, 700, -0.046em, 0.96 |
| `--t-lede` | Hero, act and closing copy | `clamp(1.05rem, .7vw + .72rem, 1.4rem)`, 1.42 |
| `--t-body` | Chapter copy | `clamp(1rem, .55vw + .72rem, 1.25rem)`, 1.5 |
| `--t-label` | Mono kickers, rail, readouts | `clamp(.7rem, .28vw + .58rem, .86rem)`, uppercase, 0.11em |
| `--s1` to `--s9` | Spacing | 4, 8, 12, 16, 24, 32, 48, 64, 96 px |

## Assets and performance

Measured numbers are in the next section of this file after each capture run
(`node scripts/showcase/capture.mjs stats`).

- Lens: modelled headless in Blender 5.3.1 from `scripts/lens/build_lens.py` (see
  `scripts/lens/README.md`). Nine parts, 97,064 triangles, 42 draw calls, knurls in geometry,
  engraving and board detail as base colour, normal and metallic-roughness maps, ambient
  occlusion baked per part into vertex colours.
- `public/showcase/lens/lens.glb`: 1,089,992 bytes (about 620 KB gzipped), meshopt compressed,
  six WebP textures inside it.
- Environment: no file. Six light cards rendered once into a 512 px cube map.
- Materials are set on the page (`components/showcase/lens/materials.ts`): coated glass by
  thin-film iridescence with no transmission pass, anodised barrels with a clear coat, bare
  metal threads and levers.
- The canvas renders on demand: a frame is drawn when the scroll changes the lens and for the few
  frames it takes to ease there, and not otherwise. ACES tone mapping, sRGB output, pixel ratio
  capped at 1.75.
- The 3D chunk is a dynamic import started when the page is idle. Hero copy, the phone and a
  lens still paint first.
- Video: only the clip on screen plays; the next chapter's clip is fetched ahead; the walkthrough
  pauses once it is slid away.

### Measured (production build, 1440x900, pixel ratio 1, whole page scrolled once)

| | |
|---|---|
| Draw calls, last frame | 51 |
| Triangles, last frame | 106,316 (the model is 97,064; the rest is the environment's light cards) |
| Textures on the GPU | 10 (six in the model, the environment cube and its filtered copy, two internal) |
| Shader programs | 11 |
| `lens.glb` over the wire | 628 KB (1,089,992 bytes on disk) |
| Lens still before the canvas draws | about 60 KB (one of seven, 36 to 60 KB each) |
| JavaScript, whole page including the 3D chunk | 465 KB transferred |
| First Load JS for `/` | 164 kB (the 3D chunk is separate and loads when idle) |
| Console errors or warnings, load and full scroll | none |

Long tasks cannot be judged here: the container renders WebGL in software, where a single frame
of this scene takes from 0.4 to 4 seconds. Frame cost on a GPU is not measured.

## Known gaps

- No bloom pass. The highlights come from the light cards.
- `pnpm lint` cannot run on this branch or its base: the repository has no ESLint config and
  `next lint` stops at its setup prompt.
- The home route is rendered on demand because it reads `?features=`.
- Stand-in media: the walkthrough is the three sample clips joined
  (`public/showcase/samples/walkthrough.mp4`), and only three chapters have clips. The lookup
  prefers `public/showcase/screens/<slug>.mp4` when the real captures arrive.
- Draft chapters reuse existing screens.
- The lens stills are captured at one viewport and scaled; the software renderer in this
  container cannot tell us frame rate on real hardware.

## How to run it

```bash
pnpm install --frozen-lockfile
pnpm dev            # http://localhost:3000  ·  /?features=final for today's eleven
pnpm test && pnpm typecheck && pnpm build
node scripts/showcase/capture.mjs stills    # lens stills (needs the site running)
node scripts/showcase/capture.mjs preview   # frames and scroll video in docs/concepts/playback/preview
node scripts/showcase/capture.mjs stats     # draw calls, triangles, bytes, long tasks
```

Regenerating the lens: `scripts/lens/README.md`.
