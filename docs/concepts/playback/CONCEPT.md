# The Teardown · concept/playback

## Thesis

A CCTV bullet camera lies taken apart on its optical axis, and the phone stands in the stack
where the image plane is. Scrolling puts the camera back together around the phone, a part
moving on nearly every chapter, while a playback rail along the bottom shows where the visitor
is in the recording of the job, from request to report. The parts are the acts. At the end the
camera is whole, on its bracket, on the same diagonal it started on.

## The object

One bullet camera in sixteen parts, front to rear: sunshield, black front bezel and window, IR
LED board (two rings of LEDs and the light sensor), housing, the lens (retaining ring, front
group, zoom ring, DC-iris unit, focus ring, rear group, back-focus ring), IR-cut filter switcher,
sensor board, then behind the image plane the main board, the rear cap with its pigtail and the
wall bracket.

It was first built as a bare varifocal lens. The owner's reaction to a sibling concept ("just
looks like another camera lens") made it a whole camera, and it was then checked against 40 real
product, installed and teardown photos (`hardware-references.md`; the photos stay out of the
repository). Three corrections the photos forced: the face is black with a clear window and a
light-barrier collar, not a printed mask; the LEDs are two rings around the lens with a visible
light sensor, not a disc in front of it; the bracket is a jointed multi-part stem with a grommet
and a Y-split pigtail, not a gland nut.

What an installer would still question: a CS-mount DC-iris lens with a back-focus ring belongs in
a box camera, and real varifocal bullets use a board-mount zoom module; 5 mm through-hole LED
rings are the older style; the layout blends an IP camera's boards with a small analog body.
The reference set has no varifocal bullet teardown to copy.

## How the camera shares the landing frame with the phone

The axis runs out of the middle of the phone's screen toward the visitor, down and to the left.
The sensor board sits behind the phone, the lens parts follow, and the housing with its ring of
LEDs and the sunshield is the nearest and largest thing, in the lower left under the hero copy.
The rear cap and bracket continue behind the phone. The phone plays the walkthrough throughout.

The landing is the first frame of the sequence, not the Calibrator's hero block: one large
two-line headline with the product name as a run-in, the playback rail and its five acts already
on screen, and the optical axis drawn as a centreline through the parts into the phone, with a
numbered marker per act that matches the rail and jumps to that act.

The page opens on the whole camera, as a still and then as the first frame of the canvas in the
same pose. It then takes itself apart along the axis and rests. After that it draws only when
the scroll or a mouse moves.

## The handoff

Scrubbed by the scroll, both ways:

1. Hero copy leaves. The camera swings off its diagonal onto the phone's own axis while the
   stack closes up, until the visitor is looking at its face and the rings of IR LEDs sit around
   the phone. This is the Calibrator's phone-in-a-dial, re-formed as a real camera.
2. As it comes onto the axis the IR-cut carrier slides across the phone's screen: a framed cyan
   pane crosses the display and the first chapter is behind it.
3. The first act's parts seat and the act opener arrives.

## The tour

- Acts and chapters come from the shared catalog (`docs/concepts/v2/feature-catalog.json`, copied
  to `components/showcase/feature-catalog.json`; a test keeps the two identical). Nothing is laid
  out for a fixed count: `/` shows 23 chapters in 5 acts, `/?features=final` shows the 11 the
  site already had, from the same code.
- Under 15 screens for the full catalog, pinned by a test (`timeline.test.ts`).
- The phone is pinned on the right. Screens crossfade; the outgoing one is removed only once it
  is covered.
- The lens and the playhead are scrubbed. Copy and screens are triggered when the stop being
  read changes and then finish on their own, so copy is at rest wherever the visitor stops and
  nothing snaps the page.
- Three tiers of entrance: the act opener (one large word, a summary, the act's chapters as jump
  links, the lens tilting off-axis), the first chapter of an act (full line-by-line reveal), and
  later chapters (a quicker change-over).
- In the tour the camera is watched from the front, so parts that have not been fitted wait off
  the right-hand edge and slide in when their turn comes. Each act's opener brings in a part
  that can be seen from the front (the body, the focus ring, the iris unit, the ring of LEDs,
  the sunshield), and each chapter lands whole parts, so the picture around the phone is
  different in every act and no stop holds a part half-way.
- The camera is never larger than the room beside the copy column allows.
- Within a stop the copy drifts and the rule under the headline fills with the scroll.
- A large ghost numeral behind the copy rolls like a tape counter.
- Playback rail: a segment per act, a tick per chapter, a boxed playhead, a readout
  (`Act 02 · 07 / 23`). Drag to scrub, hover a tick for the chapter's name and poster, arrow keys
  when focused, Home, End, Page Up and Down for acts. Play runs the tour and any scroll input
  takes control back. The rocker is previous and next. Index opens every chapter on one sheet.
- Left and right arrow keys step through the page from anywhere. `/#<slug>` lands on any act or
  chapter, `/#features` on the first act.
- Closing: the phone stays and the finished camera, on its bracket, rests on the landing's
  diagonal, aimed into the phone.

## Mobile

Copy in the top half, the phone in the lower right, the stack seen more nearly end-on so the
camera's face fits beside the phone, LED rings around the phone in the tour. The phone does not move between landing and
tour. The rail becomes a transport bar: play, rocker, track, index.

## Reduced motion, no WebGL

Under `prefers-reduced-motion` the page is a plain document: stops in flow, a sticky phone that
swaps posters (each chapter carries its own still on small screens), video with manual controls
instead of autoplay, no canvas. Each act opens on the still of the camera as built so far. Seven rendered stills of the lens (`public/showcase/lens/still-*.webp`), one per stage of
assembly, the finished camera, and one framed for a narrow screen, stand in for the 3D scene there, before the 3D chunk has drawn,
without WebGL and after a lost context. They sit in boxes framed on the phone, so nothing shifts
when the canvas takes over.

## What changed from the Calibrator

Kept: DM Sans and DM Mono, the palette, mono kickers with wide tracking, two-line headlines,
machined keys, the rocker, the phone in front of a dial. Removed: the clock faces, the travelling
digits and the "two minutes ahead" beat (time offset is an ordinary chapter). Changed: the dial is
a real lens in 3D; the side dots are a playback rail; the feature list is acts and chapters on a
pinned stage; a fuller type and spacing scale (below).

Narration steps back. Audio exists for eleven of the old slugs only, so a Listen control would
be silent on most of a 23-chapter tour. The files stay in `public/showcase/audio`. The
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

- Camera: modelled headless in Blender 5.3.1 from `scripts/lens/build_lens.py` (see
  `scripts/lens/README.md`). Sixteen parts, 142,472 triangles, knurls and LEDs in geometry,
  engraving and board detail as base colour, normal and metallic-roughness maps, ambient
  occlusion baked per part into vertex colours.
- `public/showcase/lens/lens.glb`: 1,368,924 bytes on disk, 742 KB over the wire, meshopt
  compressed, six WebP textures inside it.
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
| Draw calls, last frame | 81 |
| Triangles, last frame | 153,260 (the model is 142,472; the rest is the environment's light cards) |
| Textures on the GPU | 10 |
| Shader programs | 12 |
| `lens.glb` over the wire | 742 KB |
| Camera still before the canvas draws | 15 KB (one of eight, 10 to 25 KB each) |
| JavaScript, whole page including the 3D chunk | 471 KB transferred |
| First Load JS for `/` | 169 kB (the 3D chunk is separate and loads when idle) |
| Video, whole page scrolled | 5.0 MB (the walkthrough is 3.8 MB; clips load as their chapters are reached) |
| Everything, whole page scrolled | 7.3 MB |
| Console errors or warnings, load and full scroll | none |

The captures from the assets branch are 1080 px wide. They are re-encoded here at 720 px wide
(H.264, CRF 27), which covers the phone frame at two device pixels per CSS pixel: 20 MB became
8.5 MB for the twelve files.

Long tasks cannot be judged here: the container renders WebGL in software, where one frame of
this scene takes from half a second to several seconds. Frame cost on a GPU is not measured.

## Known gaps

- No bloom pass. The highlights come from the light cards.
- `pnpm lint` cannot run on this branch or its base: the repository has no ESLint config and
  `next lint` stops at its setup prompt.
- The home route is rendered on demand because it reads `?features=`.
- Media: the real walkthrough and the clips for the eleven recorded features are in
  `public/showcase/screens`.
- Twelve features are new to the site and have no capture yet: the phone shows a "Recording to
  come" slate with the feature's name and shot list. The catalog's second view per feature
  (`keys`, `detail`) is not used.
- The camera stills are captured at 1440x900 and coincide with the canvas there; at other sizes
  they are close, not exact. The software renderer here cannot tell us frame rate on real hardware.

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
