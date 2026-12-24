// Capture stand-in for expo-file-system/legacy: an in-memory file tree. Enough for the app to
// initialise its directories and keep media it writes during one recording session.
const files = new Map() // uri -> string contents
const dirs = new Set()
const ROOT = 'file:///capture/'

export const documentDirectory = ROOT + 'documents/'
export const cacheDirectory = ROOT + 'cache/'
export const bundleDirectory = null
export const EncodingType = { UTF8: 'utf8', Base64: 'base64' }
export const FileSystemUploadType = { BINARY_CONTENT: 0, MULTIPART: 1 }
export const FileSystemSessionType = { BACKGROUND: 0, FOREGROUND: 1 }

// One key per file however the caller spelled it: the app percent-encodes folder names in some
// places and not in others.
const norm = uri => {
  const trimmed = String(uri).replace(/\/+$/, '')
  try { return decodeURI(trimmed) } catch { return trimmed }
}
dirs.add(norm(documentDirectory))
dirs.add(norm(cacheDirectory))

export async function getInfoAsync(uri) {
  const key = norm(uri)
  if (files.has(key)) return { exists: true, isDirectory: false, uri, size: files.get(key).length, modificationTime: Date.now() / 1000 }
  if (dirs.has(key) || [...dirs, ...files.keys()].some(k => k.startsWith(key + '/'))) return { exists: true, isDirectory: true, uri, size: 0, modificationTime: Date.now() / 1000 }
  // The document picker stand-in hands out paths under inbox/; treat them as real files.
  if (key.includes('/documents/inbox/')) return { exists: true, isDirectory: false, uri, size: 48213, modificationTime: Date.now() / 1000 }
  // Blob and http(s) URLs made by the browser count as files that exist.
  if (/^(blob:|https?:|data:)/.test(String(uri))) return { exists: true, isDirectory: false, uri, size: 0, modificationTime: Date.now() / 1000 }
  return { exists: false, isDirectory: false, uri }
}
export async function makeDirectoryAsync(uri) { dirs.add(norm(uri)) }
export async function readDirectoryAsync(uri) {
  const key = norm(uri) + '/'
  const names = new Set()
  for (const k of [...files.keys(), ...dirs]) if (k.startsWith(key)) names.add(k.slice(key.length).split('/')[0])
  names.delete('')
  return [...names]
}
export async function writeAsStringAsync(uri, contents, options) {
  files.set(norm(uri), String(contents))
  // A base64 write of an image or clip becomes a data URL the browser can show.
  if (options && options.encoding === 'base64') {
    const ext = norm(uri).split('.').pop().toLowerCase()
    const type = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', mp4: 'video/mp4', m4a: 'audio/mp4', pdf: 'application/pdf' }[ext]
    if (type) origin.set(norm(uri), `data:${type};base64,${contents}`)
  }
}
export async function readAsStringAsync(uri, options) {
  const key = norm(uri)
  // Base64 of a blob-backed file (a photo): read the real bytes.
  if (options && options.encoding === 'base64' && origin.has(key)) {
    const bytes = new Uint8Array(await (await fetch(origin.get(key))).arrayBuffer())
    let binary = ''
    for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000))
    return btoa(binary)
  }
  if (!files.has(key)) throw new Error('File does not exist: ' + uri)
  return files.get(key)
}
export async function deleteAsync(uri) {
  const key = norm(uri)
  files.delete(key)
  dirs.delete(key)
  for (const k of [...files.keys()]) if (k.startsWith(key + '/')) files.delete(k)
  for (const k of [...dirs]) if (k.startsWith(key + '/')) dirs.delete(k)
}
// Copies and moves keep the source URI as the contents marker, so a browser blob URL that was
// "copied into the evidence folder" can still be shown: resolveUri() maps it back.
const origin = new Map()
export function resolveUri(uri) { return origin.get(norm(uri)) ?? uri }
// The capture stage rewrites file:///capture/... image and video sources through this, so media
// the app "saved to the evidence folder" still displays.
if (typeof window !== 'undefined') {
  window.__captureFsResolve = resolveUri
  // Lets another stand-in (the camera) place a browser blob at a file path the app can stat.
  window.__captureFsRegister = (uri, source) => { files.set(norm(uri), ''); origin.set(norm(uri), source) }
}
export async function copyAsync({ from, to }) {
  const source = norm(from)
  files.set(norm(to), files.get(source) ?? '')
  // Carry the browser-loadable source along: a blob the camera made, or the original URL.
  if (origin.has(source)) origin.set(norm(to), origin.get(source))
  else if (/^(blob:|data:|https?:)/.test(String(from))) origin.set(norm(to), from)
}
export async function moveAsync({ from, to }) { await copyAsync({ from, to }); files.delete(norm(from)) }
export async function uploadAsync() { throw new Error('Uploads are not available in the capture build') }
export async function downloadAsync(uri, fileUri) { origin.set(norm(fileUri), uri); files.set(norm(fileUri), ''); return { uri: fileUri, status: 200, headers: {} } }
export async function getFreeDiskStorageAsync() { return 64 * 1024 ** 3 }
export async function getTotalDiskCapacityAsync() { return 128 * 1024 ** 3 }

const mimeOf = key => ({ jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', mp4: 'video/mp4', mov: 'video/quicktime', m4a: 'audio/mp4', pdf: 'application/pdf' })[key.split('.').pop().toLowerCase()] || 'application/octet-stream'

// ---- the newer object API (expo-file-system), over the same in-memory tree -----------------
const uriOf = part => (part && typeof part === 'object' && 'uri' in part ? part.uri : String(part))
const join = parts => parts.map(uriOf).reduce((a, b) => (a ? a.replace(/\/+$/, '') + '/' + String(b).replace(/^\/+/, '') : b), '')

export class File {
  constructor(...parts) { this.uri = join(parts) }
  get name() { return norm(this.uri).split('/').pop() }
  get extension() { const name = this.name; return name.includes('.') ? '.' + name.split('.').pop() : '' }
  get exists() { return files.has(norm(this.uri)) || origin.has(norm(this.uri)) || norm(this.uri).includes('/documents/inbox/') }
  get size() { return (files.get(norm(this.uri)) || '').length || 48213 }
  get parentDirectory() { return new Directory(norm(this.uri).split('/').slice(0, -1).join('/')) }
  create() { if (!files.has(norm(this.uri))) files.set(norm(this.uri), '') }
  write(contents) {
    const key = norm(this.uri)
    files.set(key, contents)
    // Bytes written by the app (a photo with its EXIF block added, say) become a blob the browser can show.
    if (contents instanceof Uint8Array || contents instanceof ArrayBuffer) origin.set(key, URL.createObjectURL(new Blob([contents], { type: mimeOf(key) })))
  }
  text() { return Promise.resolve(String(files.get(norm(this.uri)) ?? '')) }
  textSync() { return String(files.get(norm(this.uri)) ?? '') }
  async bytes() {
    const key = norm(this.uri)
    const value = files.get(key)
    if (value instanceof Uint8Array) return value
    // A file that only exists as a browser blob (a camera frame): read the real bytes back.
    if (origin.has(key)) return new Uint8Array(await (await fetch(origin.get(key))).arrayBuffer())
    return new Uint8Array()
  }
  copy(destination) {
    const to = norm(uriOf(destination))
    const from = norm(this.uri)
    files.set(to, files.get(from) ?? '')
    if (origin.has(from)) origin.set(to, origin.get(from))
    else if (/^(blob:|data:|https?:)/.test(this.uri)) origin.set(to, this.uri)
  }
  move(destination) {
    this.copy(destination)
    files.delete(norm(this.uri))
    this.uri = uriOf(destination)
  }
  delete() { files.delete(norm(this.uri)); origin.delete(norm(this.uri)) }
  info() { return { exists: this.exists, uri: this.uri, size: this.size } }
}

export class Directory {
  constructor(...parts) { this.uri = join(parts) }
  get name() { return norm(this.uri).split('/').pop() }
  get exists() { const key = norm(this.uri); return dirs.has(key) || [...files.keys()].some(k => k.startsWith(key + '/')) }
  create() { dirs.add(norm(this.uri)) }
  delete() { const key = norm(this.uri); dirs.delete(key); for (const k of [...files.keys()]) if (k.startsWith(key + '/')) files.delete(k) }
  list() {
    const key = norm(this.uri) + '/'
    const names = new Set()
    for (const k of [...files.keys(), ...dirs]) if (k.startsWith(key)) names.add(k.slice(key.length).split('/')[0])
    names.delete('')
    return [...names].map(name => (dirs.has(key + name) ? new Directory(key + name) : new File(key + name)))
  }
}

export const Paths = {
  get document() { return new Directory(documentDirectory) },
  get cache() { return new Directory(cacheDirectory) },
  join: (...parts) => join(parts),
}
