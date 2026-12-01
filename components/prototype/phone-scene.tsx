'use client'

/**
 * PROTOTYPE — the WebGL half: one phone, built in code, that plays each beat's
 * recording on its screen. Loaded with `next/dynamic` (ssr: false) so three.js stays
 * out of the server render and out of every other route's bundle.
 *
 * The phone is a GENERIC handset in iPhone Air proportions (no logo, no Apple-specific
 * details — Apple's marketing guidelines forbid 3D renderings of its products). The
 * screen mesh is 1260:2736, the aspect of the owner's screen recordings, and is its own
 * mesh with 0..1 UVs, so a purchased or Blender-built body can replace this one without
 * touching the video code.
 */
import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, Line } from '@react-three/drei'
import * as THREE from 'three'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import gsap from 'gsap'

import { beatPosition, stage } from './stage'
import type { Beat, Clip } from './story'

/* ── Dimensions. 1 unit = 100 mm. ─────────────────────────────────────────────── */
const W = 0.747
const H = 1.562
const T = 0.058
const R = 0.122 // body corner radius
const EDGE = 0.011 // rounding of the frame's front and back edges
const BEZEL = 0.0257 // uniform bezel that makes the screen exactly 1260:2736
const SW = W - BEZEL * 2
const SH = H - BEZEL * 2
const SR = R - BEZEL
const FRONT = T / 2
const CAROLINA = '#99badd'

function roundedRect(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape()
  const x = -w / 2
  const y = -h / 2
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y)
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false)
  s.lineTo(x + w, y + h - r)
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false)
  s.lineTo(x + r, y + h)
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false)
  s.lineTo(x, y + r)
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false)
  return s
}

/** A flat rounded-rect face whose UVs run 0..1 across its bounding box. */
function faceGeometry(w: number, h: number, r: number): THREE.ShapeGeometry {
  const g = new THREE.ShapeGeometry(roundedRect(w, h, r), 24)
  const pos = g.attributes.position
  const uv = g.attributes.uv
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, pos.getX(i) / w + 0.5, pos.getY(i) / h + 0.5)
  }
  return g
}

function bodyGeometry(): THREE.BufferGeometry {
  const extruded = new THREE.ExtrudeGeometry(roundedRect(W - EDGE * 2, H - EDGE * 2, R - EDGE), {
    depth: T - EDGE * 2,
    bevelEnabled: true,
    bevelThickness: EDGE,
    bevelSize: EDGE,
    bevelSegments: 8,
    curveSegments: 32,
  })
  extruded.center()
  // Extrude emits one flat-shaded triangle soup; weld it so the rounded edges shade
  // as curves and catch a continuous highlight.
  extruded.deleteAttribute('uv')
  extruded.deleteAttribute('normal')
  const welded = mergeVertices(extruded, 1e-5)
  welded.computeVertexNormals()
  return welded
}

function outlinePoints(w: number, h: number, r: number, z: number): [number, number, number][] {
  const pts = roundedRect(w, h, r).getPoints(20)
  const out = pts.map((p) => [p.x, p.y, z] as [number, number, number])
  out.push(out[0])
  return out
}

function radialTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.35, 'rgba(255,255,255,0.42)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 256, 256)
  return new THREE.CanvasTexture(c)
}

function beamTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 4
  c.height = 128
  const ctx = c.getContext('2d')!
  const g = ctx.createLinearGradient(0, 0, 0, 128)
  g.addColorStop(0, 'rgba(255,255,255,0.9)')
  g.addColorStop(0.12, 'rgba(255,255,255,0.28)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 4, 128)
  return new THREE.CanvasTexture(c)
}

/* ── Recordings ───────────────────────────────────────────────────────────────── */

interface ClipEntry {
  video: HTMLVideoElement
  texture: THREE.VideoTexture
  poster: THREE.Texture | null
}

/** Lazily creates one <video> + texture per clip. Only the clip on screen plays. */
class ClipBank {
  private entries = new Map<number, ClipEntry>()
  private loader = new THREE.TextureLoader()

  constructor(private clips: readonly Clip[]) {}

  ensure(index: number): ClipEntry {
    const existing = this.entries.get(index)
    if (existing) return existing
    const clip = this.clips[index]
    const video = document.createElement('video')
    video.muted = true
    video.loop = true
    video.playsInline = true
    video.preload = 'auto'
    video.src = clip.src
    const texture = new THREE.VideoTexture(video)
    texture.colorSpace = THREE.SRGBColorSpace
    let poster: THREE.Texture | null = null
    if (clip.poster) {
      poster = this.loader.load(clip.poster)
      poster.colorSpace = THREE.SRGBColorSpace
    }
    const entry = { video, texture, poster }
    this.entries.set(index, entry)
    return entry
  }

  /** Restart `index` from its first frame; everything else stops decoding. */
  activate(index: number) {
    this.entries.forEach((entry, key) => {
      if (key !== index) entry.video.pause()
    })
    const { video } = this.ensure(index)
    try {
      video.currentTime = 0
    } catch {
      /* not seekable yet: it starts at 0 anyway */
    }
    if (!stage.paused) video.play().catch(() => {})
  }

  dispose() {
    this.entries.forEach(({ video, texture, poster }) => {
      video.pause()
      video.removeAttribute('src')
      video.load()
      texture.dispose()
      poster?.dispose()
    })
    this.entries.clear()
  }
}

/* ── The screen: the recording, plus the channel-switch static and tag ────────── */

const SCREEN_HEADER = /* glsl */ `
uniform float uGlitch;
uniform float uTime;
uniform float uOsdAlpha;
uniform sampler2D uOsd;
float ptHash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}
`

// Replaces three's <map_fragment>. The video decode line is three's own (video
// textures are decoded in the shader, not by the GPU), so colours match the source.
const SCREEN_MAP = /* glsl */ `
#ifdef USE_MAP
  vec2 ptUv = vMapUv;
  float ptBand = step(0.62, ptHash(vec2(floor(ptUv.y * 22.0), floor(uTime * 20.0))));
  float ptTear = (ptHash(vec2(floor(ptUv.y * 240.0), floor(uTime * 30.0))) - 0.5) * 0.14;
  ptUv.x += ptTear * ptBand * uGlitch;
  float ptSplit = 0.014 * uGlitch;
  vec4 sampledDiffuseColor = texture2D( map, ptUv );
  sampledDiffuseColor.r = texture2D( map, ptUv + vec2( ptSplit, 0.0 ) ).r;
  sampledDiffuseColor.b = texture2D( map, ptUv - vec2( ptSplit, 0.0 ) ).b;
  #ifdef DECODE_VIDEO_TEXTURE
    sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
  #endif
  float ptNoise = ptHash(vMapUv * vec2(310.0, 640.0) + fract(uTime) * 91.0);
  vec3 ptStatic = vec3(0.30, 0.44, 0.60) * ptNoise * ptNoise;
  sampledDiffuseColor.rgb = mix(sampledDiffuseColor.rgb, ptStatic, uGlitch * 0.82);
  sampledDiffuseColor.rgb *= 1.0 - 0.28 * uGlitch * step(0.5, fract(vMapUv.y * 300.0));
  vec4 ptOsd = texture2D( uOsd, vMapUv );
  sampledDiffuseColor.rgb = mix(sampledDiffuseColor.rgb, ptOsd.rgb, ptOsd.a * uOsdAlpha);
  diffuseColor *= sampledDiffuseColor;
#endif
`

const OSD_W = 512
const OSD_H = 1112

function drawOsd(ctx: CanvasRenderingContext2D, lines: readonly [string, string]) {
  const body = getComputedStyle(document.body)
  const mono = body.getPropertyValue('--font-jbmono').trim() || 'monospace'
  const label = body.getPropertyValue('--font-stmono').trim() || 'monospace'
  ctx.clearRect(0, 0, OSD_W, OSD_H)
  ctx.font = `700 34px ${mono}`
  const w1 = ctx.measureText(lines[0]).width
  ctx.font = `400 21px ${label}`
  const w2 = ctx.measureText(lines[1]).width
  const width = Math.max(w1 + 34, w2) + 44
  const x = 30
  const y = OSD_H - 250
  ctx.fillStyle = 'rgba(2, 6, 12, 0.82)'
  ctx.fillRect(x, y, width, 96)
  ctx.fillStyle = CAROLINA
  ctx.fillRect(x, y, 3, 96)
  ctx.fillStyle = '#ff4757'
  ctx.beginPath()
  ctx.arc(x + 30, y + 33, 7, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#f0f4f8'
  ctx.font = `700 34px ${mono}`
  ctx.textBaseline = 'middle'
  ctx.fillText(lines[0], x + 48, y + 35)
  ctx.fillStyle = CAROLINA
  ctx.font = `400 21px ${label}`
  ctx.fillText(lines[1], x + 22, y + 72)
}

/* ── Where the phone sits for each beat ───────────────────────────────────────── */

interface Pose {
  /** Position as a fraction of the viewport's width / height, from its centre. */
  x: number
  y: number
  /** Phone height as a fraction of the viewport's height. */
  s: number
  rx: number
  ry: number
  rz: number
}

function poseFor(beat: Beat, index: number, mobile: boolean): Pose {
  const alt = index % 2 === 0 ? 1 : -1
  if (mobile) {
    if (beat.kind === 'hero') return { x: 0, y: -0.37, s: 0.68, rx: 0.04, ry: -0.3, rz: 0.045 }
    if (beat.kind === 'outro') return { x: 0, y: -0.43, s: 0.56, rx: -1.02, ry: 0, rz: -0.08 }
    return { x: 0, y: 0.165, s: 0.5, rx: 0.02, ry: 0.13 * alt, rz: 0 }
  }
  if (beat.kind === 'hero') return { x: 0.235, y: -0.02, s: 0.84, rx: 0.07, ry: -0.5, rz: 0.045 }
  if (beat.kind === 'outro') return { x: 0, y: -0.36, s: 0.84, rx: -1.1, ry: 0, rz: -0.1 }
  return { x: 0.215, y: -0.005, s: 0.76, rx: 0.012 * alt, ry: -0.2 + 0.085 * alt, rz: 0.006 * alt }
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10)

/* ── The phone ────────────────────────────────────────────────────────────────── */

function Phone({ clips, beats }: { clips: readonly Clip[]; beats: readonly Beat[] }) {
  const rig = useRef<THREE.Group>(null)
  const glow = useRef<THREE.Mesh>(null)
  const wire = useRef<THREE.Group>(null)
  const beam = useRef<THREE.Group>(null)
  const size = useThree((s) => s.size)
  const gl = useThree((s) => s.gl)

  const geo = useMemo(() => {
    const cameraRing = new THREE.CylinderGeometry(0.074, 0.074, 0.016, 48)
    const cameraLens = new THREE.CylinderGeometry(0.054, 0.054, 0.018, 48)
    const cameraIris = new THREE.CylinderGeometry(0.026, 0.026, 0.019, 32)
    const flash = new THREE.CylinderGeometry(0.017, 0.017, 0.004, 24)
    ;[cameraRing, cameraLens, cameraIris, flash].forEach((g) => g.rotateX(Math.PI / 2))
    return {
      body: bodyGeometry(),
      plate: faceGeometry(W - EDGE * 2 + 0.002, H - EDGE * 2 + 0.002, R - EDGE),
      screen: faceGeometry(SW, SH, SR),
      cameraRing,
      cameraLens,
      cameraIris,
      flash,
      power: new THREE.BoxGeometry(0.014, 0.17, 0.024),
      volume: new THREE.BoxGeometry(0.014, 0.095, 0.024),
    }
  }, [])

  const planes = useMemo(
    () => ({ solid: new THREE.Plane(new THREE.Vector3(0, -1, 0), 1e3), wire: new THREE.Plane(new THREE.Vector3(0, 1, 0), 1e3) }),
    [],
  )

  const osd = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = OSD_W
    canvas.height = OSD_H
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    return { ctx: canvas.getContext('2d')!, texture }
  }, [])

  const mats = useMemo(() => {
    const clip = [planes.solid]
    const uniforms = {
      uGlitch: { value: 0 },
      uTime: { value: 0 },
      uOsdAlpha: { value: 0 },
      uOsd: { value: osd.texture },
    }
    const blank = new THREE.DataTexture(new Uint8Array([2, 4, 8, 255]), 1, 1)
    blank.colorSpace = THREE.SRGBColorSpace
    blank.needsUpdate = true
    const screen = new THREE.MeshBasicMaterial({ map: blank, toneMapped: false, clippingPlanes: clip })
    screen.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms)
      shader.fragmentShader =
        SCREEN_HEADER + shader.fragmentShader.replace('#include <map_fragment>', SCREEN_MAP)
    }
    screen.customProgramCacheKey = () => 'pt-screen'
    return {
      uniforms,
      blank,
      screen,
      // Satin metal band, tinted toward the brand's Carolina blue.
      frame: new THREE.MeshStandardMaterial({ color: '#a9bdd2', metalness: 1, roughness: 0.3, envMapIntensity: 1.35, clippingPlanes: clip }),
      bezel: new THREE.MeshStandardMaterial({ color: '#020304', metalness: 0, roughness: 0.2, clippingPlanes: clip }),
      // Reflection-only layer: black diffuse + additive blend leaves just the room's
      // highlights sliding over the glass, on top of the recording.
      glass: new THREE.MeshPhysicalMaterial({
        color: '#000000',
        metalness: 0,
        roughness: 0.03,
        ior: 1.52,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        clippingPlanes: clip,
      }),
      back: new THREE.MeshPhysicalMaterial({
        color: '#0c1a2d',
        metalness: 0.1,
        roughness: 0.48,
        clearcoat: 0.7,
        clearcoatRoughness: 0.32,
        clippingPlanes: clip,
      }),
      lens: new THREE.MeshPhysicalMaterial({ color: '#010205', metalness: 0.2, roughness: 0.05, clearcoat: 1, clippingPlanes: clip }),
      iris: new THREE.MeshStandardMaterial({ color: '#0a1f3a', metalness: 0.9, roughness: 0.15, clippingPlanes: clip }),
      flash: new THREE.MeshStandardMaterial({ color: '#d9d2bd', metalness: 0, roughness: 0.6, clippingPlanes: clip }),
      glow: new THREE.MeshBasicMaterial({
        map: radialTexture(),
        color: '#2f6fb0',
        transparent: true,
        opacity: 0,
        depthWrite: false,
        toneMapped: false,
      }),
      beamLine: new THREE.MeshBasicMaterial({ color: '#d5ecff', transparent: true, blending: THREE.AdditiveBlending, depthTest: false, toneMapped: false }),
      beamGlow: new THREE.MeshBasicMaterial({
        map: beamTexture(),
        color: '#6fb1ea',
        transparent: true,
        opacity: 0.5,
        blending: THREE.AdditiveBlending,
        depthTest: false,
        depthWrite: false,
        toneMapped: false,
        side: THREE.DoubleSide,
      }),
    }
  }, [planes, osd])

  const lines = useMemo(() => {
    const grid: [number, number, number][] = []
    for (let i = 1; i < 4; i++) {
      const x = -SW / 2 + (SW / 4) * i
      grid.push([x, -SH / 2, FRONT], [x, SH / 2, FRONT])
    }
    for (let i = 1; i < 8; i++) {
      const y = -SH / 2 + (SH / 8) * i
      grid.push([-SW / 2, y, FRONT], [SW / 2, y, FRONT])
    }
    const dx = W / 2 + 0.16
    const dy = H / 2 + 0.13
    const dims: [number, number, number][] = [
      [dx, -H / 2, 0], [dx, H / 2, 0],
      [dx - 0.035, -H / 2, 0], [dx + 0.035, -H / 2, 0],
      [dx - 0.035, H / 2, 0], [dx + 0.035, H / 2, 0],
      [-W / 2, dy, 0], [W / 2, dy, 0],
      [-W / 2, dy - 0.035, 0], [-W / 2, dy + 0.035, 0],
      [W / 2, dy - 0.035, 0], [W / 2, dy + 0.035, 0],
    ]
    const cross: [number, number, number][] = [
      [-W / 2 - 0.34, 0, 0], [W / 2 + 0.34, 0, 0],
      [0, -H / 2 - 0.26, 0], [0, H / 2 + 0.26, 0],
    ]
    const lens: [number, number, number][] = []
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * Math.PI * 2
      lens.push([CAMERA_X + Math.cos(a) * 0.074, CAMERA_Y + Math.sin(a) * 0.074, -FRONT])
    }
    return {
      front: outlinePoints(W, H, R, FRONT),
      back: outlinePoints(W, H, R, -FRONT),
      screen: outlinePoints(SW, SH, SR, FRONT),
      grid,
      dims,
      cross,
      lens,
    }
  }, [])

  const bank = useMemo(() => new ClipBank(clips), [clips])
  const shown = useRef(-1)
  const target = useRef(-1)
  const pointer = useRef({ x: 0, y: 0 })

  useEffect(() => {
    gl.localClippingEnabled = true
    // Blueprint first, then a scan line resolves it into the real thing.
    const intro = gsap.timeline({ delay: 0.25 })
    intro
      .to(stage, { wire: 1, duration: 0.55, ease: 'power2.out' })
      .to(stage, { reveal: 1, duration: 1.7, ease: 'power2.inOut' }, '+=0.35')
      .to(stage, { wire: 0, duration: 0.3 }, '-=0.25')
    return () => {
      intro.kill()
      gsap.killTweensOf(stage)
      stage.reveal = 0
      stage.wire = 0
      stage.glitch = 0
      stage.osd = 0
      bank.dispose()
      Object.values(geo).forEach((g) => g.dispose())
    }
  }, [gl, bank, geo])

  useFrame((state, delta) => {
    const group = rig.current
    if (!group) return
    const mobile = size.width < 768
    const last = beats.length - 1
    const p = Math.min(last, beatPosition(window.scrollY, window.innerHeight))
    stage.p = p

    /* Which recording should be up? */
    const wanted = beats[Math.round(p)].clip
    if (target.current !== wanted) {
      const first = target.current === -1
      target.current = wanted
      const beat = beats[Math.round(p)]
      gsap.killTweensOf(stage, 'glitch,osd')
      if (first) {
        shown.current = wanted
        bank.activate(wanted)
      } else {
        drawOsd(osd.ctx, beat.osd)
        osd.texture.needsUpdate = true
        gsap
          .timeline()
          .to(stage, { glitch: 1, duration: 0.09, ease: 'none' })
          .call(() => {
            shown.current = target.current
            bank.activate(target.current)
          })
          .to(stage, { glitch: 0, duration: 0.42, ease: 'power2.out' })
        gsap
          .timeline()
          .to(stage, { osd: 1, duration: 0.1 })
          .to(stage, { osd: 0, duration: 0.5 }, '+=1.5')
      }
      // Warm up the next recording so its first frame is ready when it is called.
      const next = beats.slice(Math.round(p) + 1).find((b) => b.clip !== wanted)
      if (next) bank.ensure(next.clip)
    }

    if (shown.current >= 0) {
      const entry = bank.ensure(shown.current)
      const ready = entry.video.readyState >= 2
      const map = ready ? entry.texture : (entry.poster ?? mats.blank)
      if (mats.screen.map !== map) {
        mats.screen.map = map
        mats.screen.needsUpdate = true
      }
      if (stage.paused && !entry.video.paused) entry.video.pause()
      else if (!stage.paused && entry.video.paused && ready) entry.video.play().catch(() => {})
    }
    mats.uniforms.uGlitch.value = stage.glitch
    mats.uniforms.uOsdAlpha.value = stage.osd
    mats.uniforms.uTime.value = state.clock.elapsedTime

    /* Where should the phone be? A pure function of scroll position. */
    const i0 = Math.floor(p)
    const i1 = Math.min(last, i0 + 1)
    const a = poseFor(beats[i0], i0, mobile)
    const b = poseFor(beats[i1], i1, mobile)
    const e = smooth(clamp01((p - i0 - 0.18) / 0.64))
    // Between two beats the phone swings a little further toward the copy and
    // back: a bigger move when the feature changes, a nod between its rows.
    const settled = beats[i0].kind !== 'hero' && beats[i1].kind !== 'outro'
    const swing = settled ? Math.sin(Math.PI * e) * (beats[i1].kind === 'feature' ? 1 : 0.4) : 0

    const k = 1 - Math.exp(-delta * 5)
    pointer.current.x += (stage.pointerX - pointer.current.x) * k
    pointer.current.y += (stage.pointerY - pointer.current.y) * k
    const t = state.clock.elapsedTime
    const calm = stage.reveal

    const vw = state.viewport.width
    const vh = state.viewport.height
    const x = lerp(a.x, b.x, e) * vw
    const y = (lerp(a.y, b.y, e) + Math.sin(t * 0.8) * 0.004 * calm) * vh
    const scale = ((lerp(a.s, b.s, e) * vh) / H) * (1 - 0.045 * swing)
    group.position.set(x, y, 0)
    group.scale.setScalar(scale)
    group.rotation.set(
      lerp(a.rx, b.rx, e) - pointer.current.y * 0.035 + Math.sin(t * 0.55) * 0.008 * calm,
      lerp(a.ry, b.ry, e) + (mobile ? 0.34 : -0.46) * swing + pointer.current.x * 0.06 + Math.sin(t * 0.42) * 0.018 * calm,
      lerp(a.rz, b.rz, e) + 0.03 * swing,
    )
    group.updateMatrixWorld()

    /* The scan: the solid phone exists below the line, the blueprint above it. */
    const revealing = stage.reveal < 1
    const scanY = revealing ? lerp(-H / 2 - 0.06, H / 2 + 0.06, stage.reveal) : 1e3
    planes.solid.set(DOWN, scanY).applyMatrix4(group.matrixWorld)
    planes.wire.set(UP, -scanY).applyMatrix4(group.matrixWorld)
    if (wire.current) {
      wire.current.visible = stage.wire > 0.001
      wire.current.traverse((o) => {
        const m = (o as THREE.Mesh).material as THREE.Material | undefined
        if (m) m.opacity = (o.userData.alpha ?? o.parent?.userData.alpha ?? 1) * stage.wire
      })
    }
    if (beam.current) {
      beam.current.visible = stage.reveal > 0.001 && revealing
      beam.current.position.y = scanY
    }
    if (glow.current) {
      glow.current.position.set(x, y, -0.6)
      glow.current.scale.setScalar(scale * 3.4)
      mats.glow.opacity = 0.34 * stage.reveal
    }
  })

  const wireProps = { color: CAROLINA, transparent: true, clippingPlanes: [planes.wire] as THREE.Plane[], depthTest: false }

  return (
    <>
      <mesh ref={glow} material={mats.glow} renderOrder={-1}>
        <planeGeometry args={[1, 1]} />
      </mesh>

      <group ref={rig}>
        <mesh geometry={geo.body} material={mats.frame} />
        <mesh geometry={geo.plate} material={mats.bezel} position-z={FRONT + 0.0004} />
        <mesh geometry={geo.screen} material={mats.screen} position-z={FRONT + 0.0009} />
        <mesh geometry={geo.plate} material={mats.glass} position-z={FRONT + 0.0015} renderOrder={2} />
        <mesh geometry={geo.plate} material={mats.back} position-z={-FRONT - 0.0004} rotation-y={Math.PI} />

        {/* A plain single camera: no brand's signature bar or bump. */}
        <group position={[CAMERA_X, CAMERA_Y, -FRONT - 0.006]}>
          <mesh geometry={geo.cameraRing} material={mats.frame} />
          <mesh geometry={geo.cameraLens} material={mats.lens} />
          <mesh geometry={geo.cameraIris} material={mats.iris} />
          <mesh geometry={geo.flash} material={mats.flash} position={[-0.135, 0, 0.005]} />
        </group>

        <mesh geometry={geo.power} material={mats.frame} position={[W / 2 + 0.002, 0.24, 0]} />
        <mesh geometry={geo.volume} material={mats.frame} position={[-W / 2 - 0.002, 0.36, 0]} />
        <mesh geometry={geo.volume} material={mats.frame} position={[-W / 2 - 0.002, 0.24, 0]} />

        <group ref={wire} visible={false}>
          <Line points={lines.front} lineWidth={1.4} {...wireProps} />
          <Line points={lines.back} lineWidth={1} userData={{ alpha: 0.45 }} {...wireProps} />
          <Line points={lines.screen} lineWidth={1} userData={{ alpha: 0.8 }} {...wireProps} />
          <Line points={lines.lens} lineWidth={1} userData={{ alpha: 0.45 }} {...wireProps} />
          <Line points={lines.grid} segments lineWidth={0.75} userData={{ alpha: 0.22 }} {...wireProps} />
          <Line points={lines.dims} segments lineWidth={1} userData={{ alpha: 0.55 }} {...wireProps} clippingPlanes={[]} />
          <Line
            points={lines.cross}
            segments
            dashed
            dashSize={0.03}
            gapSize={0.022}
            lineWidth={0.75}
            userData={{ alpha: 0.3 }}
            {...wireProps}
            clippingPlanes={[]}
          />
        </group>

        <group ref={beam} visible={false} renderOrder={5}>
          <mesh material={mats.beamLine} position-z={FRONT + 0.02}>
            <planeGeometry args={[W + 0.5, 0.005]} />
          </mesh>
          <mesh material={mats.beamGlow} position={[0, -0.13, FRONT + 0.02]}>
            <planeGeometry args={[W + 0.3, 0.26]} />
          </mesh>
        </group>
      </group>
    </>
  )
}

const CAMERA_X = W / 2 - 0.15
const CAMERA_Y = H / 2 - 0.15
const UP = new THREE.Vector3(0, 1, 0)
const DOWN = new THREE.Vector3(0, -1, 0)

/** The room the phone reflects: a few soft panels, built in code so nothing is
 *  fetched. The area in front of the phone is left dark on purpose, so the glass
 *  stays clear while the phone holds still and only catches light as it turns. */
function Studio() {
  return (
    <Environment resolution={512} frames={1}>
      <color attach="background" args={['#020409']} />
      <Lightformer form="rect" intensity={2.6} position={[0, 6, 1]} rotation-x={Math.PI / 2} scale={[10, 5, 1]} />
      <Lightformer form="rect" intensity={7} position={[-7, 0.5, 0]} rotation-y={Math.PI / 2} scale={[5, 0.7, 1]} />
      <Lightformer form="rect" intensity={1.1} position={[-7, 0, -4]} rotation-y={Math.PI / 2} scale={[6, 9, 1]} />
      <Lightformer form="rect" intensity={5} color={CAROLINA} position={[7, 1, -1]} rotation-y={-Math.PI / 2} scale={[1.1, 9, 1]} />
      <Lightformer form="rect" intensity={0.9} color="#17406e" position={[0, -6, 0]} rotation-x={-Math.PI / 2} scale={[12, 12, 1]} />
      <Lightformer form="rect" intensity={1.6} color="#7fb4e6" position={[0, 2, -8]} scale={[14, 6, 1]} />
      {/* Off to the front-left: out of the glass's view while the phone rests, swept
          across it in the hero pose and each time the phone turns. */}
      <Lightformer form="rect" intensity={1.7} position={[-7.5, 2.5, 4]} target={[0, 0, 0]} scale={[0.8, 9, 1]} />
    </Environment>
  )
}

export default function PhoneScene({ clips, beats }: { clips: readonly Clip[]; beats: readonly Beat[] }) {
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ fov: 22, position: [0, 0, 9], near: 1, far: 40 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance', toneMapping: THREE.NeutralToneMapping }}
    >
      <Studio />
      <Phone clips={clips} beats={beats} />
    </Canvas>
  )
}
