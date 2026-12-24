import { LensLab, type LensLabParams } from '@/components/showcase/lens/LensLab'

// Bare bench for judging the lens asset on its own. Query parameters:
//   model=dome|lens (dome is the default)  ir=0..1 (dome IR LEDs)
//   cam=x,y,z  target=x,y,z  up=x,y,z  fov=24  near=0.02  iris=0..1  zoom=rad  focus=rad
//   cable=0 (hide the iris cable)  backdrop=1 (checkerboard DOM behind the canvas)  env=1
export const metadata = {
  title: 'Lens lab',
  robots: { index: false, follow: false },
}

type Search = Record<string, string | string[] | undefined>

const num = (value: Search[string], fallback: number) => {
  const n = Number(Array.isArray(value) ? value[0] : value)
  return value !== undefined && Number.isFinite(n) ? n : fallback
}

const vec = (value: Search[string], fallback: [number, number, number]): [number, number, number] => {
  const parts = String(Array.isArray(value) ? value[0] : (value ?? '')).split(',').map(Number)
  return parts.length === 3 && parts.every(Number.isFinite) ? [parts[0], parts[1], parts[2]] : fallback
}

export default async function LensLabPage({ searchParams }: { searchParams: Promise<Search> }) {
  const q = await searchParams
  const params: LensLabParams = {
    // default: the dome hanging bubble-down, three-quarter from below
    cam: vec(q.cam, [5, -3.5, 17]),
    target: vec(q.target, [0.55, -0.2, -0.6]),
    up: vec(q.up, q.model === 'lens' ? [0, 1, 0] : [0.498, -0.1812, -0.848]),
    fov: num(q.fov, 24),
    near: num(q.near, 0.02),
    iris: num(q.iris, 0),
    zoom: num(q.zoom, 0),
    focus: num(q.focus, 0),
    ir: num(q.ir, 0.6),
    model: q.model === 'lens' ? 'lens' : 'dome',
    cable: q.cable !== '0',
    backdrop: q.backdrop === '1',
    env: num(q.env, 1),
  }
  return <LensLab params={params} />
}
