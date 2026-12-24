// Cuts the feature clips, the walkthrough, their posters and the EDL data from segment masters.
//
//   node scripts/showcase/capture/edit.mjs [--work .capture] [--out public/showcase/screens] [--only slug,slug]
//        [--source demo]   cut everything from the demo masters even when app masters exist
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { existsSync } from 'node:fs'
import { CLIPS, WALKTHROUGH, TIMING, CAVEATS, MISSING } from './clips.mjs'

const args = process.argv.slice(2)
const option = name => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : undefined }
const work = resolve(option('work') ?? '.capture')
const out = resolve(option('out') ?? 'public/showcase/screens')
const only = option('only')?.split(',')
const FPS = 30
mkdirSync(join(out, 'hd'), { recursive: true })
/** The default rendition: the handset on the page is 310 to 480 CSS px wide. */
const SMALL = { width: 720, height: 1566 }
const scratch = join(work, 'edit')
mkdirSync(scratch, { recursive: true })

// Masters per source: the site's /demo, and the React Native app's web export when it was recorded.
const MASTERS = { demo: 'masters', app: 'app-masters' }
const forced = option('source')
const segments = {}
for (const [source, folder] of Object.entries(MASTERS)) {
  const index = join(work, folder, 'segments.json')
  if (existsSync(index) && (!forced || forced === source)) segments[source] = Object.fromEntries(JSON.parse(readFileSync(index, 'utf8')).map(s => [s.name, s]))
}
/** The source a clip is cut from: the app when it has a cut and masters, otherwise the demo. */
const sourceFor = clip => (clip.app && segments.app ? 'app' : clip.demo && segments.demo ? 'demo' : null)
const ffmpeg = argv => execFileSync('ffmpeg', ['-v', 'error', '-nostdin', '-y', ...argv], { stdio: ['ignore', 'inherit', 'inherit'] })
const probe = file => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]).toString())
const frame = seconds => Math.round(seconds * FPS) / FPS

/** Resolve a part's cut points to seconds within its segment master. */
function resolvePart(part, source) {
  const segment = segments[source][part.segment]
  if (!segment) throw new Error(`no ${source} master for segment "${part.segment}". Record it first.`)
  const at = (value, fallback) => {
    if (value === undefined) return fallback
    if (typeof value === 'number') return value
    const mark = segment.marks.find(m => m.label === value)
    if (!mark) throw new Error(`segment "${part.segment}" has no mark "${value}"`)
    return mark.t
  }
  const from = frame(at(part.from, 0))
  const to = frame(at(part.to, segment.seconds))
  if (!(to > from)) throw new Error(`empty cut in "${part.segment}": ${from} to ${to}`)
  return { ...part, file: segment.file, from, to, seconds: frame(to - from) }
}

// Masters are full-range BT.601 as decoded from the screenshots; delivery is limited-range BT.709.
const DELIVERY = 'scale=in_color_matrix=bt601:out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p,setsar=1'

function build(clip, { crf, maxrate, hdCrf, hdMaxrate }) {
  const source = sourceFor(clip)
  if (!source) throw new Error(`no masters to cut "${clip.slug}" from`)
  const parts = clip[source].map(part => resolvePart(part, source))
  const { hero, dissolve } = TIMING

  // The still the clip opens and ends on: the last frame of the last part.
  const last = parts[parts.length - 1]
  const still = join(scratch, clip.slug + '-still.png')
  ffmpeg(['-ss', String(Math.max(0, last.to - 1 / FPS)), '-i', last.file, '-frames:v', '1', '-update', '1', still])

  const inputs = ['-loop', '1', '-framerate', String(FPS), '-t', String(hero + dissolve), '-i', still]
  const filters = ['[0:v]fps=30,format=yuv444p,setsar=1[p0]']
  parts.forEach((part, i) => {
    inputs.push('-i', part.file)
    filters.push(`[${i + 1}:v]trim=start=${part.from}:end=${part.to},setpts=PTS-STARTPTS,fps=30,format=yuv444p,setsar=1[p${i + 1}]`)
  })
  // Chain the dissolves. `cursor` is where the running output ends; each join overlaps by one dissolve.
  let cursor = hero + dissolve
  let label = 'p0'
  const timeline = []
  parts.forEach((part, i) => {
    const offset = frame(cursor - dissolve)
    filters.push(`[${label}][p${i + 1}]xfade=transition=fade:duration=${dissolve}:offset=${offset}[x${i + 1}]`)
    timeline.push({ ...part, in: offset, out: frame(offset + part.seconds) })
    cursor = offset + part.seconds
    label = 'x' + (i + 1)
  })
  // Two renditions from the same frames: the default at handset size, and the full-size one
  // under hd/ for the enlarged phone view.
  filters.push(`[${label}]split=2[full][small]`, `[full]${DELIVERY}[hd]`, `[small]scale=${SMALL.width}:${SMALL.height}:flags=lanczos,${DELIVERY}[sd]`)

  const file = join(out, clip.slug + '.mp4')
  const hdFile = join(out, 'hd', clip.slug + '.mp4')
  const encode = (quality, rate) => [
    '-an', '-map_metadata', '-1', '-c:v', 'libx264', '-preset', 'slow', '-profile:v', 'high', '-crf', String(quality), '-maxrate', rate, '-bufsize', '4M',
    '-g', '60', '-r', String(FPS), '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv', '-movflags', '+faststart',
  ]
  ffmpeg([...inputs, '-filter_complex', filters.join(';'), '-map', '[sd]', ...encode(crf, maxrate), file, '-map', '[hd]', ...encode(hdCrf, hdMaxrate), hdFile])
  // The poster is the clip's first frame, at twice the phone's logical size.
  const poster = join(out, clip.slug + '.webp')
  ffmpeg(['-i', still, '-vf', 'scale=804:-2:flags=lanczos', '-frames:v', '1', '-c:v', 'libwebp', '-quality', '84', '-update', '1', poster])
  return { slug: clip.slug, source, file, poster, seconds: +probe(file).toFixed(2), bytes: statSync(file).size, hdBytes: statSync(hdFile).size, posterBytes: statSync(poster).size, timeline }
}

const report = { clips: [], walkthrough: null, skipped: [] }
for (const clip of CLIPS) {
  if (only && !only.includes(clip.slug)) continue
  // A clip that only has an app cut cannot be made from demo masters alone: leave it out.
  if (!sourceFor(clip)) { report.skipped.push(clip.slug); console.log(`${clip.slug.padEnd(18)} skipped: no masters for it`); continue }
  const built = build(clip, { crf: 24, maxrate: '900k', hdCrf: 23, hdMaxrate: '2200k' })
  report.clips.push(built)
  console.log(`${built.slug.padEnd(18)} ${built.source.padEnd(5)} ${String(built.seconds).padStart(6)} s  ${(built.bytes / 1e6).toFixed(2)} MB  hd ${(built.hdBytes / 1e6).toFixed(2)} MB`)
}
if (!only || only.includes(WALKTHROUGH.slug)) {
  // The walkthrough has a size cap (8 MB), and its satellite-map beat is the expensive part.
  const built = build(WALKTHROUGH, { crf: 27, maxrate: '300k', hdCrf: 27, hdMaxrate: '900k' })
  report.walkthrough = built
  console.log(`${built.slug.padEnd(18)} ${built.source.padEnd(5)} ${String(built.seconds).padStart(6)} s  ${(built.bytes / 1e6).toFixed(2)} MB`)
}
// A partial re-cut (--only) updates the last full report rather than replacing it, so the EDL
// always describes every file in the set.
const reportFile = join(work, 'edl.json')
if (only && existsSync(reportFile)) {
  const previous = JSON.parse(readFileSync(reportFile, 'utf8'))
  const fresh = new Map(report.clips.map(clip => [clip.slug, clip]))
  report.clips = previous.clips.map(clip => fresh.get(clip.slug) ?? clip).concat(report.clips.filter(clip => !previous.clips.some(old => old.slug === clip.slug)))
  report.walkthrough = report.walkthrough ?? previous.walkthrough
  report.skipped = previous.skipped ?? []
}
if (!only || existsSync(reportFile)) {
  writeFileSync(reportFile, JSON.stringify(report, null, 2))
  const edl = resolve(option('edl') ?? 'docs/concepts/v2/capture/EDL.md')
  mkdirSync(resolve(edl, '..'), { recursive: true })
  writeFileSync(edl, renderEdl(report))
  console.log('EDL written to ' + edl)
}

/** The edit decision list as a document. Regenerated on every cut, so it never drifts. */
function renderEdl({ clips, walkthrough, skipped }) {
  const clock = seconds => `${Math.floor(seconds / 60)}:${(seconds % 60).toFixed(1).padStart(4, '0')}`
  const size = bytes => (bytes / 1e6).toFixed(2) + ' MB'
  const cut = part => `\`${part.segment}\` ${part.from.toFixed(2)} to ${part.to.toFixed(2)} s`
  const inWalkthrough = slug => {
    const hits = walkthrough.timeline.filter(part => part.feature === slug)
    return hits.length ? hits.map(part => `${clock(part.in)} to ${clock(part.out)}`).join(', ') : 'not in the walkthrough'
  }
  const used = new Set([...clips.map(clip => clip.source), walkthrough.source])
  const total = clips.reduce((sum, clip) => sum + clip.bytes + clip.posterBytes, walkthrough.bytes + walkthrough.posterBytes)
  const hdTotal = clips.reduce((sum, clip) => sum + clip.hdBytes, walkthrough.hdBytes)
  const lines = [
    '# Capture EDL',
    '',
    'Generated by `scripts/showcase/capture/edit.mjs`. Do not edit by hand: change `clips.mjs` or `demo-job.mjs` and run `pnpm showcase:capture`.',
    '',
    '- Sources: **app** is the React Native app\'s own web export (the accurate, current UI). **demo** is this site\'s `/demo`, a hand-built copy of it. The table below says which each clip came from.',
    `- This set: ${clips.filter(clip => clip.source === 'app').length} clips from the app, ${clips.filter(clip => clip.source === 'demo').length} from the demo. The walkthrough is from the ${walkthrough.source}.`,
    '- Two renditions of every file, cut from the same frames: the default `public/showcase/screens/<name>.mp4` at 720x1566 for the handset on the page, and `public/showcase/screens/hd/<name>.mp4` at 1080x2348 for the enlarged phone view. Both 30 fps, H.264 High, yuv420p, BT.709, faststart, no audio track. Posters are WebP, 804x1748.',
    `- Loop: every clip opens on a ${TIMING.hero.toFixed(1)} s still of its own last frame and dissolves (${TIMING.dissolve} s) into the action, so first and last frame are the same picture. The poster is that frame.`,
    `- Default set: ${size(total)} (${clips.length} clips, the walkthrough and ${clips.length + 1} posters). The hd/ copies add ${size(hdTotal)}.`,
    '',
    '## Walkthrough',
    '',
    `\`public/showcase/screens/walkthrough.mp4\`, source **${walkthrough.source}**, ${walkthrough.seconds.toFixed(1)} s, ${size(walkthrough.bytes)} (hd ${size(walkthrough.hdBytes)}). Parts join with a ${TIMING.dissolve} s dissolve.`,
    '',
    '| In | Out | Feature | Cut from master |',
    '| --- | --- | --- | --- |',
    ...walkthrough.timeline.map(part => `| ${clock(part.in)} | ${clock(part.out)} | ${part.feature ?? 'closing shot'} | ${cut(part)} |`),
    '',
    '## Feature clips',
    '',
    '| Slug | Source | Duration | Size | hd size | In the walkthrough at | Cut from master |',
    '| --- | --- | --- | --- | --- | --- | --- |',
    ...clips.map(clip => `| ${clip.slug} | ${clip.source} | ${clip.seconds.toFixed(1)} s | ${size(clip.bytes)} | ${size(clip.hdBytes)} | ${inWalkthrough(clip.slug)} | ${clip.timeline.map(cut).join('; ')} |`),
    '',
    '## Scripted steps',
    '',
    ...clips.map(clip => `- **${clip.slug}** (${clip.source}): ${CLIPS.find(entry => entry.slug === clip.slug).steps[clip.source]}`),
    '',
    '## No clip',
    '',
    ...MISSING.map(entry => `- **${entry.slug}**: ${entry.why}`),
    ...skipped.map(slug => `- **${slug}**: has only an app cut, and no app masters were recorded for this set.`),
    '',
    '## Stubbed or faked',
    '',
    ...CAVEATS.shared.map(line => '- ' + line),
    ...(used.has('app') ? ['', '### Clips from the app', '', ...CAVEATS.app.map(line => '- ' + line)] : []),
    ...(used.has('demo') ? ['', '### Clips from the demo', '', ...CAVEATS.demo.map(line => '- ' + line)] : []),
    '',
  ]
  return lines.join('\n')
}
