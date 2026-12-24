// Network stubs for capture. Every outbound request the app would make to Mapbox or to the
// import model is answered locally with fictional data, so a recording needs no keys and never
// shows a real place.
import { readFileSync } from 'node:fs'
import { EXTRACTED, PLACES, JOB } from './fixtures/job.mjs'
import { townStyle } from './fixtures/town.mjs'

const glyphs = readFileSync(new URL('./fixtures/glyphs-0-255.pbf', import.meta.url))
const json = body => ({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(body) })

const context = place => ({
  address: { name: place.address, address_number: place.address.split(' ')[0], street_name: place.address.split(' ').slice(1).join(' ') },
  street: { name: place.address.split(' ').slice(1).join(' ') },
  place: { name: place.city },
  region: { name: 'Ontario', region_code: 'ON' },
  country: { name: 'Canada', country_code: 'CA' },
})
const properties = (place, index) => ({
  name: place.address,
  mapbox_id: 'capture-' + index,
  feature_type: 'address',
  address: place.address,
  full_address: `${place.address}, ${place.city}, Ontario, Canada`,
  place_formatted: `${place.city}, Ontario, Canada`,
  context: context(place),
  coordinates: { latitude: place.lat, longitude: place.lng, accuracy: 'rooftop' },
  accuracy: 'rooftop',
  language: 'en',
})
const asFeature = (place, index) => ({ type: 'Feature', id: 'capture-' + index, geometry: { type: 'Point', coordinates: [place.lng, place.lat] }, properties: properties(place, index) })
const matches = query => {
  const q = query.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean)
  const hits = PLACES.map((place, index) => ({ place, index })).filter(({ place }) => q.some(word => (place.address + ' ' + place.business).toLowerCase().includes(word)))
  return hits.length ? hits : [{ place: PLACES[0], index: 0 }]
}
const nearest = (lat, lng) => PLACES.map((place, index) => ({ place, index, d: Math.hypot(place.lat - lat, place.lng - lng) })).sort((a, b) => a.d - b.d)[0]

/**
 * @param {object} options
 * @param {string} options.origin where the page is served (the drawn map's glyphs hang off it)
 * @param {boolean} [options.liveMap] let Mapbox styles, tiles, sprites and fonts through to the
 *   network. Address search and geocoding stay local either way, so addresses stay fictional.
 */
export async function installRoutes(page, { origin, liveMap = false }) {
  await page.route('**/api/extract', route => route.fulfill(json({ rawText: JSON.stringify(EXTRACTED) })))

  await page.route(/https:\/\/[a-z.]*mapbox\.com\/.*/, route => {
    const url = new URL(route.request().url())
    const path = decodeURIComponent(url.pathname)
    if (url.hostname.startsWith('events.') || path.includes('/map-sessions/')) return route.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*' }, body: '' })
    if (path.includes('/searchbox/v1/suggest')) {
      // A field that already holds a full address gets no dropdown: the app re-queries when a
      // value is filled in for it, and a list opening by itself is not something a viewer should see.
      const q = (url.searchParams.get('q') ?? '').trim().toLowerCase()
      const complete = PLACES.some(place => place.address.toLowerCase() === q)
      return route.fulfill(json({ suggestions: complete ? [] : matches(q).map(({ place, index }) => properties(place, index)), attribution: '' }))
    }
    if (path.includes('/searchbox/v1/retrieve/')) {
      const index = Number(path.split('capture-')[1] ?? 0) || 0
      return route.fulfill(json({ type: 'FeatureCollection', features: [asFeature(PLACES[index], index)], attribution: '' }))
    }
    if (path.includes('/geocode/v6/forward') || path.includes('/searchbox/v1/forward')) {
      return route.fulfill(json({ type: 'FeatureCollection', features: matches(url.searchParams.get('q') ?? '').slice(0, 1).map(({ place, index }) => asFeature(place, index)), attribution: '' }))
    }
    if (path.includes('/geocode/v6/reverse')) {
      const hit = nearest(Number(url.searchParams.get('latitude') ?? JOB.site.lat), Number(url.searchParams.get('longitude') ?? JOB.site.lng))
      return route.fulfill(json({ type: 'FeatureCollection', features: [asFeature(hit.place, hit.index)], attribution: '' }))
    }
    if (liveMap) return route.continue()
    if (path.startsWith('/styles/v1/')) return route.fulfill(json(townStyle(origin)))
    console.warn('[routes] unhandled Mapbox request', url.hostname + path)
    return route.fulfill({ status: 404, headers: { 'access-control-allow-origin': '*' }, body: '' })
  })

  await page.route('**/__capture/glyphs/**', route => route.fulfill({ status: 200, contentType: 'application/x-protobuf', headers: { 'access-control-allow-origin': '*' }, body: glyphs }))
}
