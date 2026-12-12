// Run from the repository root. Re-encode portrait device captures (including
// HEVC / QuickTime) as small, streaming-friendly, silent H.264 chapter files.
import { execFileSync } from 'node:child_process'
import { readFileSync, existsSync, renameSync, rmSync } from 'node:fs'
import { resolve } from 'node:path'

const [slug, input, flag] = process.argv.slice(2)
const names = Object.keys(JSON.parse(readFileSync('components/showcase/narration.json', 'utf8')))
  .filter(name => !['start', 'calibration', 'try-dvren'].includes(name))
if (!names.includes(slug) || !input || (flag && flag !== '--replace')) {
  console.error('node scripts/showcase/prepare-recording.mjs <chapter> <capture.mov> [--replace]')
  console.error(names.join(', '))
  process.exit(1)
}
const destination = resolve('public/showcase/screens', slug + '.mp4')
if (resolve(input) === destination) throw new Error('Choose a separate source capture.')
if (existsSync(destination) && flag !== '--replace') throw new Error('Recording exists. Pass --replace to update it.')
const temp = destination + '.' + process.pid + '.mp4'
try {
  execFileSync('ffmpeg', [
    '-v', 'error', '-nostdin', '-i', resolve(input), '-map', '0:v:0', '-an', '-map_metadata', '-1',
    '-vf', "scale='min(900,iw)':-2:flags=lanczos,scale=trunc(iw/2)*2:ih,setsar=1,format=yuv420p",
    '-c:v', 'libx264', '-crf', '19', '-fpsmax', '30', '-g', '60', '-movflags', '+faststart', temp,
  ], { stdio: 'inherit' })
  renameSync(temp, destination)
  console.log('Ready for the next build at ' + destination)
} finally {
  rmSync(temp, { force: true })
}
