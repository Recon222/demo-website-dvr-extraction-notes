// Finds a Mapbox public token for capture, if the machine has one: the environment first, then
// the git-ignored .env.local at the repository root. With a token the map is recorded on live
// Mapbox tiles; without one a drawn fictional town stands in (fixtures/town.mjs). The token is
// never written to any file this tooling produces.
import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..')

export function mapboxToken() {
  const fromEnv = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || process.env.EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN
  if (fromEnv && fromEnv !== 'pk.capture-stub') return fromEnv
  const file = resolve(root, '.env.local')
  if (!existsSync(file)) return null
  const match = readFileSync(file, 'utf8').match(/^\s*(?:NEXT_PUBLIC_MAPBOX_TOKEN|EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN)\s*=\s*(pk\.[\w.-]+)/m)
  return match ? match[1] : null
}

/** True when the map will be recorded on live tiles. Fixtures place the job accordingly. */
export const LIVE_MAP = Boolean(mapboxToken())
