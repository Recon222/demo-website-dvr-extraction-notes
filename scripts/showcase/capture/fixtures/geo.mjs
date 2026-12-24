// Where the fictional job is placed on the globe.
//
// Without a Mapbox token the map is a drawn town, and its origin sits in open water on Lake
// Ontario, far from any shore, so every coordinate on screen is a point on the lake.
//
// With a token the map shows live satellite tiles, so the pins need real ground under them. They
// are placed on Exhibition Place in Toronto: public, city-owned event grounds (halls, a stadium,
// parking lots), not anyone's home or business. The names and addresses stay invented.
import { LIVE_MAP } from '../mapbox-token.mjs'

export const ORIGIN = LIVE_MAP ? { lat: 43.6336, lng: -79.4152 } : { lat: 43.5712, lng: -78.9145 }
const M_LAT = 1 / 111_320
const M_LNG = 1 / (111_320 * Math.cos((ORIGIN.lat * Math.PI) / 180))
const ROT = (-14 * Math.PI) / 180

/** Local metres (x along the east-west streets, y along the north-south ones) to [lng, lat]. */
export function ll(x, y) {
  const rx = x * Math.cos(ROT) - y * Math.sin(ROT)
  const ry = x * Math.sin(ROT) + y * Math.cos(ROT)
  return [+(ORIGIN.lng + rx * M_LNG).toFixed(6), +(ORIGIN.lat + ry * M_LAT).toFixed(6)]
}
