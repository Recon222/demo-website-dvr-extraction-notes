// A fictional harbour town drawn as GeoJSON, used as the basemap in place of Mapbox satellite
// tiles. It is centred on open water in Lake Ontario, so no pin lands on a real place.
import { ll } from './geo.mjs'

const rect = (x, y, w, h) => [[ll(x, y), ll(x + w, y), ll(x + w, y + h), ll(x, y + h), ll(x, y)]]
const feature = (geometry, properties = {}) => ({ type: 'Feature', geometry, properties })

// A seeded generator keeps the town identical between runs.
let seed = 20260312
const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296)

const STREETS_EW = [
  { y: -420, name: 'Quay Road', major: true }, { y: -270, name: 'Lantern Row' }, { y: -120, name: 'Chandler Street' },
  { y: -22, name: 'Wharf Street', major: true }, { y: 180, name: 'Capstan Avenue' }, { y: 330, name: 'Ferry Lane', major: true },
  { y: 480, name: 'Mooring Street' },
]
const STREETS_NS = [
  { x: -560, name: 'Beacon Street' }, { x: -380, name: 'Tiller Street' }, { x: -200, name: 'Harbour Road', major: true },
  { x: -64, name: 'Gull Street' }, { x: 160, name: 'Meridian Avenue', major: true }, { x: 340, name: 'Slipway Street' },
  { x: 520, name: 'Breakwater Road' },
]
const EXTENT = { x0: -700, x1: 660, y0: -560, y1: 620 }

export function town() {
  const land = [], parks = [], roads = [], buildings = [], piers = []
  // The shoreline runs along the south edge; everything beyond the land polygon is lake.
  const shore = []
  for (let x = -1500; x <= 1500; x += 100) shore.push(ll(x, -640 + 40 * Math.sin(x / 210) + 26 * Math.sin(x / 67)))
  land.push(feature({ type: 'Polygon', coordinates: [[...shore, ll(1500, 1800), ll(-1500, 1800), shore[0]]] }))
  for (const px of [-300, 60, 420]) piers.push(feature({ type: 'Polygon', coordinates: rect(px, -820, 26, 220) }))
  parks.push(feature({ type: 'Polygon', coordinates: rect(-360, 200, 140, 110) }, { name: 'Lantern Green' }))
  parks.push(feature({ type: 'Polygon', coordinates: rect(360, -540, 140, 100) }, { name: 'Slipway Park' }))

  for (const s of STREETS_EW) roads.push(feature({ type: 'LineString', coordinates: [ll(EXTENT.x0 - 500, s.y), ll(EXTENT.x1 + 500, s.y)] }, { name: s.name, major: !!s.major }))
  for (const s of STREETS_NS) roads.push(feature({ type: 'LineString', coordinates: [ll(s.x, EXTENT.y0 - 40), ll(s.x, EXTENT.y1 + 500)] }, { name: s.name, major: !!s.major }))

  // Fill each block with a few footprints set back from the kerb.
  for (let i = 0; i < STREETS_NS.length - 1; i++) {
    for (let j = 0; j < STREETS_EW.length - 1; j++) {
      const x0 = STREETS_NS[i].x + 14, x1 = STREETS_NS[i + 1].x - 14
      const y0 = STREETS_EW[j].y + 14, y1 = STREETS_EW[j + 1].y - 14
      if (parks.length && ((i === 1 && j === 4) || (i === 5 && j === 0))) continue
      for (const [rowY, depth] of [[y0, 44], [y1 - 44, 44]]) {
        let x = x0
        while (x < x1 - 18) {
          const w = Math.min(x1 - x, 18 + rand() * 34)
          const d = depth - rand() * 14
          if (rand() > 0.12) buildings.push(feature({ type: 'Polygon', coordinates: rect(x, rowY === y0 ? rowY : rowY + (depth - d), w - 3, d) }, { h: 1 + Math.floor(rand() * 3) }))
          x += w
        }
      }
    }
  }
  return { land, parks, roads, buildings, piers }
}

/** A Mapbox style document that draws the town. Colours are chosen to read as a night aerial. */
export function townStyle(origin) {
  const t = town()
  const fc = features => ({ type: 'geojson', data: { type: 'FeatureCollection', features } })
  return {
    version: 8,
    name: 'Port Meridian (fictional)',
    glyphs: `${origin}/__capture/glyphs/{fontstack}/{range}.pbf`,
    sources: { land: fc(t.land), parks: fc(t.parks), roads: fc(t.roads), buildings: fc(t.buildings), piers: fc(t.piers) },
    layers: [
      { id: 'water', type: 'background', paint: { 'background-color': '#0d2233' } },
      { id: 'land', type: 'fill', source: 'land', paint: { 'fill-color': '#1d2a2b' } },
      { id: 'piers', type: 'fill', source: 'piers', paint: { 'fill-color': '#3a4144' } },
      { id: 'parks', type: 'fill', source: 'parks', paint: { 'fill-color': '#1f3a2a' } },
      { id: 'road-case', type: 'line', source: 'roads', layout: { 'line-cap': 'round' }, paint: { 'line-color': '#11181b', 'line-width': ['interpolate', ['exponential', 1.6], ['zoom'], 12, 1.5, 16, ['case', ['get', 'major'], 13, 9], 19, ['case', ['get', 'major'], 70, 48]] } },
      { id: 'road', type: 'line', source: 'roads', layout: { 'line-cap': 'round' }, paint: { 'line-color': ['case', ['get', 'major'], '#59626a', '#444c53'], 'line-width': ['interpolate', ['exponential', 1.6], ['zoom'], 12, 0.8, 16, ['case', ['get', 'major'], 10, 6.5], 19, ['case', ['get', 'major'], 58, 38]] } },
      { id: 'buildings', type: 'fill', source: 'buildings', minzoom: 13.5, paint: { 'fill-color': ['match', ['get', 'h'], 1, '#3b4347', 2, '#4a5257', '#565f64'], 'fill-outline-color': '#20272a' } },
      { id: 'road-label', type: 'symbol', source: 'roads', minzoom: 14, layout: { 'symbol-placement': 'line', 'text-field': ['get', 'name'], 'text-font': ['Open Sans Semibold'], 'text-size': ['interpolate', ['linear'], ['zoom'], 14, 10, 18, 14], 'symbol-spacing': 320, 'text-letter-spacing': 0.04 }, paint: { 'text-color': '#e6edf2', 'text-halo-color': 'rgba(10,16,20,0.9)', 'text-halo-width': 1.4 } },
      { id: 'park-label', type: 'symbol', source: 'parks', minzoom: 15, layout: { 'text-field': ['get', 'name'], 'text-font': ['Open Sans Semibold'], 'text-size': 11 }, paint: { 'text-color': '#9fd0ae', 'text-halo-color': 'rgba(10,16,20,0.9)', 'text-halo-width': 1.2 } },
    ],
  }
}
