'use client'

import { Suspense, useEffect, useMemo, useRef, type RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import type { Stop } from './catalog'
import { LENS } from './optics'
import type { Frame } from './useTour'
import { DomeModel, type DomeState } from './lens/DomeModel'
import { DOME_SPEC } from './lens/domeSpec'
import { LENS_SPEC } from './lens/lensSpec'
import { LensStudio, LENS_GL, configureLensRenderer } from './lens/LensStudio'
import { drawScale, SCALE } from './scale'

// React Three Fiber 9 still constructs THREE.Clock, which three r183+ announces as deprecated on
// every load. The notice is about the library pairing, not this page, so that one line is dropped.
if (typeof window !== 'undefined') {
  const warn = console.warn
  console.warn = (...args: unknown[]) => {
    if (typeof args[0] === 'string' && args[0].includes('THREE.Clock: This module has been deprecated')) return
    warn(...args)
  }
}

const FOV = 22
const DISTANCE = 10
const HALF = Math.tan(THREE.MathUtils.degToRad(FOV / 2))

type Props = {
  frame: RefObject<Frame>
  stops: Stop[]
  onReady: () => void
  onLost: () => void
}

/**
 * A transparent canvas between the phone and the copy. It draws only when the
 * scroll asks for a frame.
 */
export default function LensStage({ frame, stops, onReady, onLost }: Props) {
  return <Canvas className="vf-canvas" frameloop="demand" dpr={[1, 1.75]} gl={LENS_GL}
    camera={{ fov: FOV, position: [0, 0, DISTANCE], near: 0.02, far: 80 }}
    onCreated={state => {
      configureLensRenderer(state)
      state.gl.domElement.addEventListener('webglcontextlost', onLost, { once: true })
    }}>
    <LensStudio />
    <Suspense fallback={null}>
      <Rig frame={frame} stops={stops} onReady={onReady} />
    </Suspense>
  </Canvas>
}

const eye = new THREE.Vector3(0, 0, DISTANCE)
const zero = new THREE.Vector3()
const centre = new THREE.Vector3()
const look = new THREE.Matrix4()
const spin = new THREE.Quaternion()
const up = new THREE.Vector3(0, 1, 0)
const a = { position: new THREE.Vector3(), quaternion: new THREE.Quaternion(), scale: 1 }
const b = { position: new THREE.Vector3(), quaternion: new THREE.Quaternion(), scale: 1 }
const target = new THREE.Vector3()
const aim = new THREE.Vector3()
const matrix = new THREE.Matrix4()
const roll = new THREE.Quaternion()
const axisZ = new THREE.Vector3(0, 0, 1)
const normal = new THREE.Vector3()

const DOME = {
  centre: new THREE.Vector3(...DOME_SPEC.boundingSphere.centre),
  radius: DOME_SPEC.baseRadius * 1.08,
  apex: new THREE.Vector3(...DOME_SPEC.apexDirection),
  bubble: new THREE.Vector3(...DOME_SPEC.bubbleCentre),
}
const down = new THREE.Vector3()
const apex = new THREE.Vector3()

/**
 * Point the lens along a direction with the housing as it hangs from a ceiling: the
 * bubble's apex falls toward the bottom of the frame. Only the roll about the lens axis is chosen.
 */
function hang(direction: THREE.Vector3, into: THREE.Quaternion, turn = 0) {
  face(direction, into)
  apex.copy(DOME.apex).applyQuaternion(into)
  // Angle, about the lens axis, between where the apex points on screen and straight down.
  down.set(0, -1, 0).addScaledVector(direction, direction.y).normalize()
  apex.addScaledVector(direction, -apex.dot(direction)).normalize()
  const angle = Math.atan2(direction.dot(normal.crossVectors(apex, down)), apex.dot(down))
  return into.premultiply(roll.setFromAxisAngle(direction, angle + turn))
}

/** Orient +Z (the front of the lens) along a direction, keeping the thumbscrews up. */
const face = (direction: THREE.Vector3, into: THREE.Quaternion) =>
  into.setFromRotationMatrix(matrix.lookAt(direction, zero, up))

function Rig({ frame, stops, onReady }: Pick<Props, 'frame' | 'stops' | 'onReady'>) {
  const lens = useRef<THREE.Group>(null)
  const drum = useRef<THREE.Group>(null)
  const sleeve = useRef<THREE.MeshStandardMaterial>(null)
  const mirror = useRef<THREE.Mesh>(null)
  const pupil = useRef<THREE.Mesh>(null)
  const state = useRef<DomeState>({ iris: 0.25, zoom: 0, focus: 0, ir: 0.35 })
  const invalidate = useThree(three => three.invalidate)
  const gl = useThree(three => three.gl)

  const scale = useMemo(() => {
    const canvas = document.createElement('canvas')
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = gl.capabilities.getMaxAnisotropy()
    texture.wrapS = THREE.RepeatWrapping
    const paint = () => {
      drawScale(canvas, stops)
      texture.needsUpdate = true
      invalidate()
    }
    paint()
    // The engraving is set in the page's mono face once it has loaded.
    void document.fonts.load('400 24px M').then(paint, () => {})
    return texture
  }, [stops, gl, invalidate])
  useEffect(() => () => scale.dispose(), [scale])

  // The phone's picture as the camera's glass holds it: reflected in the bubble on the landing,
  // and in the lens's front element on the way in and at the close. A still of the walkthrough,
  // so the landing draws nothing while it rests.
  const glint = useMemo(() => {
    const texture = new THREE.TextureLoader().load('/showcase/screens/walkthrough.webp', () => invalidate())
    texture.colorSpace = THREE.SRGBColorSpace
    // A reflection is mirrored left to right.
    texture.wrapS = THREE.RepeatWrapping
    texture.repeat.x = -1
    texture.offset.x = 1
    // In the lens glass the picture is shown the right way round, so its text can be read.
    const upright = new THREE.TextureLoader().load('/showcase/screens/walkthrough.webp', () => invalidate())
    upright.colorSpace = THREE.SRGBColorSpace
    return { texture, upright, geometry: patch(), feather: feather(false), round: feather(true) }
  }, [invalidate])
  useEffect(() => () => {
    glint.texture.dispose()
    glint.upright.dispose()
    glint.geometry.dispose()
    glint.feather.dispose()
    glint.round.dispose()
  }, [glint])

  useEffect(() => {
    const shot = frame.current
    shot.render = () => invalidate()
    invalidate()
    // The poster yields only after a frame with the model in it is on screen.
    const handle = requestAnimationFrame(() => requestAnimationFrame(onReady))
    return () => {
      cancelAnimationFrame(handle)
      shot.render = undefined
    }
  }, [frame, invalidate, onReady])

  useFrame(({ camera }) => {
    const group = lens.current
    const shot = frame.current
    if (!group || !shot.height) return
    const o = shot.optics
    // One world unit at the picture plane, in CSS pixels.
    const unit = 2 * DISTANCE * HALF / shot.height
    const world = (x: number, y: number, into: THREE.Vector3) =>
      into.set((x - shot.width / 2) * unit, (shot.height / 2 - y) * unit, 0)
    world(shot.phone.x + shot.phone.width / 2, shot.phone.y + shot.phone.height / 2, target)

    if (o.ring <= 0) {
      // Landing: the whole camera in the foreground as it hangs from a ceiling, three-quarter on,
      // its lens looking past the viewer toward the phone.
      aim.set(0.3, -0.22, 0.93).normalize()
      hang(aim, a.quaternion)
      a.scale = shot.hero.width / 2 / DOME.radius * unit
      world(shot.hero.x + shot.hero.width / 2, shot.hero.y + shot.hero.height / 2, a.position)
      a.position.addScaledVector(normal.copy(DOME.centre).applyQuaternion(a.quaternion), -a.scale)
      // On the axis: the eye looks straight down the lens, and the phone is behind the camera's glass.
      aim.copy(target).sub(eye).normalize()
      b.position.copy(eye).addScaledVector(aim, o.camera)
      hang(aim.negate(), b.quaternion)
      b.scale = 1
      mix(group, o.axis)
      group.visible = o.shade > 0
    } else {
      // Beside the barrel: the focus ring crosses the bottom of the frame under a fixed index.
      const radius = shot.ring.height * unit
      face(aim.set(1, 0.03, -0.14).normalize(), a.quaternion)
      a.quaternion.multiply(roll.setFromAxisAngle(axisZ, SCALE.roll))
      // Hang the lens from the index mark: the point of the sleeve that faces the viewer sits on it.
      world(shot.ring.x + shot.ring.width / 2, shot.ring.y + shot.ring.height * (1.5 - o.ring), a.position)
      const around = Math.PI - SCALE.elevation - SCALE.roll
      normal.set(Math.cos(around) * SCALE.radius, Math.sin(around) * SCALE.radius, SCALE.z)
      a.position.addScaledVector(normal.applyQuaternion(a.quaternion), -radius)
      a.scale = radius
      // Stepped back out, facing the dome.
      // The housing is below the frame and the bubble rises from the bottom edge, the lens looking out of it.
      aim.set(-0.03, 0.3, 1).normalize()
      hang(aim, b.quaternion, Math.PI)
      // The close is a macro: the slot is the bubble, so the lens and the picture it holds are large.
      b.scale = shot.face.width / 2 / DOME_SPEC.bubbleRadius * unit
      world(shot.face.x + shot.face.width / 2, shot.face.y + shot.face.height / 2, b.position)
      b.position.addScaledVector(normal.copy(DOME.bubble).applyQuaternion(b.quaternion), -b.scale)
      mix(group, o.face)
      group.visible = true
    }

    // Beside the ring the viewer is inside the bubble: its near wall and the near half of the
    // LED board are behind the eye, which a near plane just in front of the barrel stands for.
    const near = o.ring > 0 ? THREE.MathUtils.lerp(DISTANCE - a.scale * 0.2, 0.02, Math.min(1, o.face * 4)) : 0.02
    const view = camera as THREE.PerspectiveCamera
    if (Math.abs(view.near - near) > 1e-4) {
      view.near = near
      view.updateProjectionMatrix()
    }

    state.current.iris = o.iris
    state.current.zoom = o.zoom
    state.current.focus = o.focus
    state.current.ir = o.ir
    if (mirror.current) {
      const material = mirror.current.material as THREE.MeshBasicMaterial
      material.opacity = o.reflection * 0.8
      mirror.current.visible = o.reflection > 0.01
      if (mirror.current.visible) {
        // A convex mirror shows the phone where the surface normal bisects the eye and the phone.
        group.updateMatrixWorld()
        centre.copy(DOME.bubble).applyMatrix4(group.matrixWorld)
        normal.copy(eye).sub(centre).normalize().add(aim.copy(target).sub(centre).normalize()).normalize()
        look.lookAt(normal, zero, up)
        spin.setFromRotationMatrix(look)
        mirror.current.quaternion.copy(group.quaternion).invert().multiply(spin)
      }
    }
    if (pupil.current) {
      const material = pupil.current.material as THREE.MeshBasicMaterial
      material.opacity = o.eye * 0.9
      pupil.current.visible = o.eye > 0.01
      // The housing hangs at an angle about the lens axis; the picture stays level with the page.
      normal.set(0, 1, 0).applyQuaternion(group.quaternion)
      pupil.current.rotation.z = Math.atan2(normal.x, normal.y)
    }
    if (drum.current && sleeve.current) {
      drum.current.rotation.z = SCALE.index + shot.scale * LENS.notch * SCALE.turn
      sleeve.current.opacity = Math.min(1, o.ring * 2) * (1 - Math.min(1, o.face * 3))
      drum.current.visible = sleeve.current.opacity > 0.01
    }
  })

  return <group ref={lens}>
    <DomeModel state={state} pigtail={false} />
    {/* The engraved index: a sleeve over the front of the focus ring that turns with it. */}
    <group ref={drum} position={[0, 0, SCALE.z]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} renderOrder={5}>
        <cylinderGeometry args={[SCALE.radius, SCALE.radius, SCALE.width, 160, 1, true]} />
        <meshStandardMaterial ref={sleeve} map={scale} emissiveMap={scale} emissive="#ffffff" emissiveIntensity={0.55} transparent roughness={0.42} metalness={0.7} />
      </mesh>
    </group>
    <mesh ref={mirror} position={DOME_SPEC.bubbleCentre} geometry={glint.geometry} renderOrder={40}>
      <meshBasicMaterial map={glint.texture} alphaMap={glint.feather} transparent depthWrite={false} depthTest={false}
        blending={THREE.AdditiveBlending} toneMapped={false} />
    </mesh>
    <mesh ref={pupil} position={[0, 0, LENS_SPEC.zFrontElement[0] + 0.02]} renderOrder={41}>
      <planeGeometry args={[LENS_SPEC.clearFront * 2 * 1080 / 2348 * 1.5, LENS_SPEC.clearFront * 2 * 1.5]} />
      <meshBasicMaterial map={glint.upright} alphaMap={glint.round} transparent depthWrite={false}
        blending={THREE.AdditiveBlending} toneMapped={false} />
    </mesh>
  </group>
}

/** A portrait patch of the bubble's surface, facing +Z, for the reflected picture to lie on. */
function patch() {
  const radius = DOME_SPEC.bubbleRadius * 1.004
  const geometry = new THREE.PlaneGeometry(radius * 0.38, radius * 0.38 * 2348 / 1080, 12, 24)
  const position = geometry.attributes.position
  const point = new THREE.Vector3()
  for (let i = 0; i < position.count; i++) {
    point.set(position.getX(i), position.getY(i), radius).normalize().multiplyScalar(radius)
    position.setXYZ(i, point.x, point.y, point.z)
  }
  geometry.computeVertexNormals()
  return geometry
}

/** Soft edges, so the picture sits in the glass and not on it: a rounded card, or the lens's round opening. */
function feather(round: boolean) {
  const canvas = document.createElement('canvas')
  canvas.width = round ? 128 : 64
  canvas.height = round ? 128 * 2348 / 1080 : 128
  const context = canvas.getContext('2d')!
  context.fillStyle = '#000'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.filter = 'blur(' + (round ? 9 : 5) + 'px)'
  context.fillStyle = '#fff'
  context.beginPath()
  if (round) context.arc(64, canvas.height / 2, 64 / 1.5 - 6, 0, Math.PI * 2)
  else context.roundRect(9, 9, 46, 110, 9)
  context.fill()
  return new THREE.CanvasTexture(canvas)
}

function mix(group: THREE.Group, t: number) {
  group.position.lerpVectors(a.position, b.position, t)
  group.quaternion.slerpQuaternions(a.quaternion, b.quaternion, t)
  group.scale.setScalar(THREE.MathUtils.lerp(a.scale, b.scale, t))
}
