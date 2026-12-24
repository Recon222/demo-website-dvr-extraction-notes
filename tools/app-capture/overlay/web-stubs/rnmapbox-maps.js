// Capture stand-in for @rnmapbox/maps on the web, built on mapbox-gl. It covers the part of the
// API the app's case map uses: MapView, Camera, ShapeSource, CircleLayer, SymbolLayer, Images and
// MarkerView. The app's own sources, layer styles, camera stops and tap handling drive a real
// mapbox-gl map; the basemap style is whatever the capture stage answers the style request with.
const React = require('react')
const ReactDOM = require('react-dom')
const mapboxgl = require('mapbox-gl')

const MapContext = React.createContext(null)
const SourceContext = React.createContext(null)

const CSS = `
  .mapboxgl-map { position: relative; overflow: hidden; font: 12px/20px sans-serif; }
  .mapboxgl-canvas-container, .mapboxgl-canvas { position: absolute; left: 0; top: 0; }
  .mapboxgl-canvas { outline: none; }
  .mapboxgl-marker { position: absolute; top: 0; left: 0; will-change: transform; }
  .mapboxgl-control-container { display: none; }
  .mapboxgl-canary { background-color: salmon; }
`
function ensureCss() {
  if (document.getElementById('capture-mapbox-css')) return
  const style = document.createElement('style')
  style.id = 'capture-mapbox-css'
  style.textContent = CSS
  document.head.appendChild(style)
}

const kebab = key => key.replace(/[A-Z]/g, letter => '-' + letter.toLowerCase())
const SYMBOL_PAINT = /-(color|opacity|halo-color|halo-width|halo-blur|translate|translate-anchor|emissive-strength|occlusion-opacity)$/
/** rnmapbox takes one camelCase style object; mapbox-gl wants it split into layout and paint. */
function splitStyle(type, style) {
  const layout = {}
  const paint = {}
  for (const [key, value] of Object.entries(style || {})) {
    if (value === undefined) continue
    const name = kebab(key)
    const isLayout = name === 'visibility' || name.endsWith('-sort-key') || (type === 'symbol' && !SYMBOL_PAINT.test(name)) || (type === 'line' && /^line-(cap|join|miter-limit|round-limit)$/.test(name))
    if (isLayout) layout[name] = value
    else paint[name] = value
  }
  return { layout, paint }
}

function cameraState(map) {
  const center = map.getCenter()
  const bounds = map.getBounds()
  return {
    properties: {
      center: [center.lng, center.lat], zoom: map.getZoom(), heading: map.getBearing(), pitch: map.getPitch(),
      bounds: { ne: [bounds.getEast(), bounds.getNorth()], sw: [bounds.getWest(), bounds.getSouth()] },
    },
    gestures: { isGestureActive: false },
    timestamp: Date.now(),
  }
}

const MapView = React.forwardRef(function MapView(props, ref) {
  const host = React.useRef(null)
  const [map, setMap] = React.useState(null)
  const latest = React.useRef(props)
  latest.current = props

  React.useEffect(() => {
    ensureCss()
    // A real token (live tiles) comes from the capture stage; otherwise the stage answers the
    // style request itself and any placeholder will do.
    mapboxgl.accessToken = window.__captureMapboxToken || 'pk.capture-stub'
    let style = props.styleURL || 'mapbox://styles/mapbox/standard'
    if (!props.styleURL && props.styleJSON) { try { style = JSON.parse(props.styleJSON) } catch { /* keep the default */ } }
    const instance = new mapboxgl.Map({ container: host.current, style, attributionControl: false, logoPosition: 'top-left', center: [0, 0], zoom: 1, fadeDuration: 0, preserveDrawingBuffer: true })
    // The capture stage reads the camera from here to know when the map has settled.
    window.__captureMap = instance
    instance.on('load', () => {
      setMap(instance)
      latest.current.onDidFinishLoadingStyle?.()
      latest.current.onDidFinishLoadingMap?.()
    })
    instance.on('move', () => latest.current.onCameraChanged?.(cameraState(instance)))
    instance.on('idle', () => latest.current.onMapIdle?.(cameraState(instance)))
    instance.on('click', event => latest.current.onPress?.({
      type: 'Feature', geometry: { type: 'Point', coordinates: [event.lngLat.lng, event.lngLat.lat] },
      properties: { screenPointX: event.point.x, screenPointY: event.point.y },
    }))
    return () => instance.remove()
  }, [])

  const around = (point, radius, layers) => {
    const [x, y] = point
    const existing = (layers || []).filter(id => map.getLayer(id))
    const features = map.queryRenderedFeatures([[x - radius, y - radius], [x + radius, y + radius]], layers ? { layers: existing } : undefined)
    return { type: 'FeatureCollection', features: features.map(f => ({ type: 'Feature', id: f.id, geometry: f.geometry, properties: f.properties })) }
  }
  React.useImperativeHandle(ref, () => ({
    getCenter: async () => { const c = map.getCenter(); return [c.lng, c.lat] },
    getZoom: async () => map.getZoom(),
    getVisibleBounds: async () => { const b = map.getBounds(); return [[b.getEast(), b.getNorth()], [b.getWest(), b.getSouth()]] },
    getPointInView: async coordinate => { const p = map.project(coordinate); return [p.x, p.y] },
    getCoordinateFromView: async point => { const c = map.unproject(point); return [c.lng, c.lat] },
    queryRenderedFeaturesAtTap: async (point, radius, layers) => around(point, radius || 0, layers),
    queryRenderedFeaturesAtPoint: async (point, _filter, layers) => around(point, 0, layers),
    queryRenderedFeaturesInRect: async (bbox, _filter, layers) => {
      const existing = (layers || []).filter(id => map.getLayer(id))
      const [top, right, bottom, left] = bbox
      const features = map.queryRenderedFeatures([[left, top], [right, bottom]], layers ? { layers: existing } : undefined)
      return { type: 'FeatureCollection', features: features.map(f => ({ type: 'Feature', id: f.id, geometry: f.geometry, properties: f.properties })) }
    },
  }), [map])

  const flat = Array.isArray(props.style) ? Object.assign({}, ...props.style.flat(Infinity).filter(Boolean)) : props.style || {}
  return React.createElement('div', { 'data-testid': props.testID, style: { position: 'absolute', inset: 0, display: 'flex', flex: flat.flex } },
    React.createElement('div', { ref: host, style: { position: 'absolute', inset: 0 } }),
    // Children mount straight away, as they do natively; each waits for the map through context.
    React.createElement(MapContext.Provider, { value: map }, props.children))
})

function applyStop(map, stop, animate) {
  if (!stop) return
  if (window.__captureMapLog) window.__captureMapLog.push(JSON.stringify(stop))
  const pad = stop.padding || stop.bounds || {}
  const padding = { top: pad.paddingTop || 0, bottom: pad.paddingBottom || 0, left: pad.paddingLeft || 0, right: pad.paddingRight || 0 }
  const duration = animate ? stop.animationDuration ?? 0 : 0
  if (stop.bounds && stop.bounds.ne && stop.bounds.sw) {
    map.fitBounds([stop.bounds.sw, stop.bounds.ne], { padding, duration, ...(stop.zoomLevel != null ? { maxZoom: stop.zoomLevel } : { maxZoom: 17 }) })
  } else if (stop.centerCoordinate) {
    const options = { center: stop.centerCoordinate, padding, duration, ...(stop.zoomLevel != null ? { zoom: stop.zoomLevel } : {}), ...(stop.heading != null ? { bearing: stop.heading } : {}), ...(stop.pitch != null ? { pitch: stop.pitch } : {}) }
    if (duration && stop.animationMode === 'flyTo') map.flyTo(options)
    else map.easeTo(options)
  }
}

const Camera = React.forwardRef(function Camera(props, ref) {
  const map = React.useContext(MapContext)
  // A stop set before the map has loaded is kept and applied once it has, as the native camera does.
  const pending = React.useRef(null)
  React.useEffect(() => {
    if (!map) return
    applyStop(map, pending.current || props.defaultSettings, false)
    pending.current = null
  }, [map])
  React.useImperativeHandle(ref, () => ({
    setCamera: stop => { if (map) applyStop(map, stop, true); else pending.current = stop },
    flyTo: (centerCoordinate, animationDuration = 2000) => map && map.flyTo({ center: centerCoordinate, duration: animationDuration }),
    moveTo: (centerCoordinate, animationDuration = 0) => map && map.easeTo({ center: centerCoordinate, duration: animationDuration }),
    zoomTo: (zoomLevel, animationDuration = 2000) => map && map.easeTo({ zoom: zoomLevel, duration: animationDuration }),
    fitBounds: (ne, sw, padding = 0, animationDuration = 0) => map && map.fitBounds([sw, ne], { padding: typeof padding === 'number' ? padding : 0, duration: animationDuration }),
  }), [map])
  return null
})

const ShapeSource = React.forwardRef(function ShapeSource(props, ref) {
  const map = React.useContext(MapContext)
  const [ready, setReady] = React.useState(false)
  const layerIds = React.useRef(new Set())
  const empty = { type: 'FeatureCollection', features: [] }
  React.useEffect(() => {
    if (!map) return undefined
    map.addSource(props.id, { type: 'geojson', data: props.shape || empty, cluster: Boolean(props.cluster), clusterRadius: props.clusterRadius ?? 50, ...(props.clusterMaxZoomLevel != null ? { clusterMaxZoom: props.clusterMaxZoomLevel } : {}), ...(props.clusterProperties ? { clusterProperties: props.clusterProperties } : {}) })
    setReady(true)
    return () => { try { for (const id of layerIds.current) if (map.getLayer(id)) map.removeLayer(id); if (map.getSource(props.id)) map.removeSource(props.id) } catch { /* the map is already gone */ } }
  }, [map, props.id])
  React.useEffect(() => { if (ready && map.getSource(props.id)) map.getSource(props.id).setData(props.shape || empty) }, [ready, props.shape])
  React.useImperativeHandle(ref, () => ({
    getClusterExpansionZoom: feature => new Promise((resolve, reject) => {
      const id = typeof feature === 'number' ? feature : feature?.properties?.cluster_id
      map.getSource(props.id).getClusterExpansionZoom(id, (error, zoom) => (error ? reject(error) : resolve(zoom)))
    }),
    getClusterLeaves: (feature, limit, offset) => new Promise((resolve, reject) => {
      map.getSource(props.id).getClusterLeaves(feature?.properties?.cluster_id, limit, offset, (error, features) => (error ? reject(error) : resolve({ type: 'FeatureCollection', features })))
    }),
  }), [map, props.id])
  if (!ready) return null
  return React.createElement(SourceContext.Provider, { value: { id: props.id, layerIds: layerIds.current } }, props.children)
})

function makeLayer(type) {
  return function Layer(props) {
    const map = React.useContext(MapContext)
    const source = React.useContext(SourceContext)
    const sourceId = props.sourceID || source?.id
    React.useEffect(() => {
      if (!map || !sourceId) return undefined
      const { layout, paint } = splitStyle(type, props.style)
      const layer = { id: props.id, type, source: sourceId, layout, paint, ...(props.filter ? { filter: props.filter } : {}), ...(props.minZoomLevel != null ? { minzoom: props.minZoomLevel } : {}), ...(props.maxZoomLevel != null ? { maxzoom: props.maxZoomLevel } : {}) }
      try { map.addLayer(layer, props.belowLayerID && map.getLayer(props.belowLayerID) ? props.belowLayerID : undefined) } catch (error) { console.warn('[capture map] layer ' + props.id + ': ' + error.message) }
      source?.layerIds.add(props.id)
      return () => { try { if (map.getLayer(props.id)) map.removeLayer(props.id) } catch { /* gone with the map */ } }
    }, [map, sourceId, props.id, JSON.stringify(props.filter), JSON.stringify(props.style)])
    return null
  }
}

function Images(props) {
  const map = React.useContext(MapContext)
  React.useEffect(() => {
    if (!map) return
    const { Image } = require('react-native')
    for (const [name, asset] of Object.entries(props.images || {})) {
      const uri = typeof asset === 'string' ? asset : asset?.uri || Image.resolveAssetSource?.(asset)?.uri
      if (!uri || map.hasImage(name)) continue
      map.loadImage(uri, (error, image) => { if (!error && image && !map.hasImage(name)) map.addImage(name, image) })
    }
  }, [map])
  return null
}

function MarkerView(props) {
  const map = React.useContext(MapContext)
  const [element] = React.useState(() => document.createElement('div'))
  React.useEffect(() => {
    if (!map) return undefined
    const anchor = props.anchor || { x: 0.5, y: 0.5 }
    const marker = new mapboxgl.Marker({ element, anchor: anchor.y >= 1 ? 'bottom' : anchor.y <= 0 ? 'top' : 'center' }).setLngLat(props.coordinate).addTo(map)
    return () => marker.remove()
  }, [map, JSON.stringify(props.coordinate)])
  return ReactDOM.createPortal(props.children, element)
}

const Null = () => null
const Mapbox = {
  setAccessToken: async () => null,
  setTelemetryEnabled() {},
  setWellKnownTileServer() {},
  MapView, Camera, ShapeSource, Images, MarkerView,
  CircleLayer: makeLayer('circle'), SymbolLayer: makeLayer('symbol'), FillLayer: makeLayer('fill'), LineLayer: makeLayer('line'),
  PointAnnotation: MarkerView, StyleImport: Null, RasterLayer: Null, UserLocation: Null, Image: Null, Callout: Null, Atmosphere: Null, Light: Null,
  StyleURL: { Street: 'mapbox://styles/mapbox/streets-v12', Satellite: 'mapbox://styles/mapbox/satellite-v9', SatelliteStreet: 'mapbox://styles/mapbox/satellite-streets-v12', Dark: 'mapbox://styles/mapbox/dark-v11', Light: 'mapbox://styles/mapbox/light-v11', Outdoors: 'mapbox://styles/mapbox/outdoors-v12' },
  UserTrackingMode: { Follow: 'normal', FollowWithHeading: 'compass', FollowWithCourse: 'course' },
  offlineManager: { getPacks: async () => [], createPack: async () => {}, deletePack: async () => {}, setTileCountLimit() {} },
  Logger: { setLogLevel() {}, setLogCallback() {} },
}
module.exports = Mapbox
module.exports.default = Mapbox
