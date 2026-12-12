// Run from the project root after replacing the chapter narration MP3s.
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'

const source = 'components/showcase'
const scripts = JSON.parse(readFileSync(source + '/narration.json', 'utf8'))
const bars = 51
const lines = Object.keys(scripts).map(slug => {
  const pcm = execFileSync('ffmpeg', [
    '-loglevel', 'error', '-i', 'public/showcase/audio/' + slug + '.mp3',
    '-ar', '8000', '-ac', '1', '-f', 's16le', '-',
  ])
  const length = pcm.length / 2
  if (length < bars) throw new Error('Empty or incomplete recording for ' + slug)
  const rms = Array.from({ length: bars }, (_, index) => {
    const start = Math.floor(index * length / bars)
    const end = Math.floor((index + 1) * length / bars)
    let sum = 0
    for (let i = start; i < end; i++) sum += pcm.readInt16LE(i * 2) ** 2
    return Math.sqrt(sum / (end - start))
  })
  const peak = Math.max(...rms, 1)
  const values = rms.map(value => Number((value / peak).toFixed(3)))
  return '  ' + JSON.stringify(slug) + ': ' + JSON.stringify(values)
})
writeFileSync(source + '/waveforms.json', '{\n' + lines.join(',\n') + '\n}\n')
