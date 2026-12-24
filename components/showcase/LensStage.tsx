'use client'

import { Suspense, useEffect, useMemo, useRef, type RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import type { Stop } from './catalog'
import { LENS } from './optics'
import type { Frame } from './useTour'
import { LensModel, type LensState } from './lens/LensModel'
import { LensStudio, LENS_GL, configureLensRenderer } from './lens/LensStudio'
import { drawScale, SCALE } from './scale'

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
const up = new THREE.Vector3(0, 1, 0)
const a = { position: new THREE.Vector3(), quaternion: new THREE.Quaternion(), scale: 1 }
const b = { position: new THREE.Vector3(), quaternion: new THREE.Quaternion(), scale: 1 }
const target = new THREE.Vector3()
const aim = new THREE.Vector3()
const matrix = new THREE.Matrix4()
const roll = new THREE.Quaternion()
const axisZ = new THREE.Vector3(0, 0, 1)
const normal = new THREE.Vector3()

/** Orient +Z (the front of the lens) along a direction, keeping the thumbscrews up. */
const face = (direction: THREE.Vector3, into: THREE.Quaternion) =>
  into.setFromRotationMatrix(matrix.lookAt(direction, zero, up))

function Rig({ frame, stops, onReady }: Pick<Props, 'frame' | 'stops' | 'onReady'>) {
  const lens = useRef<THREE.Group>(null)
  const drum = useRef<THREE.Group>(null)
  const sleeve = useRef<THREE.MeshStandardMaterial>(null)
  const state = useRef<LensState & { ir: number }>({ iris: 0.25, zoom: 0, focus: 0, ir: 0.35 })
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

  useFrame(() => {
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
      // Landing: in the foreground, three-quarter on, the lens inside the bubble looking past the viewer toward the phone.
      world(shot.hero.x + shot.hero.width / 2, shot.hero.y + shot.hero.height / 2, a.position)
      aim.copy(target).sub(a.position).setZ(0).normalize().multiplyScalar(0.72).setZ(0.7)
      face(aim.normalize(), a.quaternion)
      a.scale = shot.hero.width / 2 * unit
      // On the axis: the eye looks straight down the lens, and the phone is behind the camera's glass.
      aim.copy(target).sub(eye).normalize()
      b.position.copy(eye).addScaledVector(aim, o.camera)
      face(aim.negate(), b.quaternion)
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
      world(shot.face.x + shot.face.width / 2, shot.face.y + shot.face.height / 2, b.position)
      face(aim.set(-0.2, 0.12, 1).normalize(), b.quaternion)
      b.scale = shot.face.width / 2 * unit
      mix(group, o.face)
      group.visible = true
    }

    state.current.iris = o.iris
    state.current.zoom = o.zoom
    state.current.focus = o.focus
    state.current.ir = o.ir
    if (drum.current && sleeve.current) {
      drum.current.rotation.z = SCALE.index + shot.scale * LENS.notch * SCALE.turn
      sleeve.current.opacity = Math.min(1, o.ring * 2) * (1 - Math.min(1, o.face * 3))
      drum.current.visible = sleeve.current.opacity > 0.01
    }
  })

  return <group ref={lens}>
    <LensModel state={state} />
    {/* The engraved index: a sleeve over the front of the focus ring that turns with it. */}
    <group ref={drum} position={[0, 0, SCALE.z]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} renderOrder={5}>
        <cylinderGeometry args={[SCALE.radius, SCALE.radius, SCALE.width, 160, 1, true]} />
        <meshStandardMaterial ref={sleeve} map={scale} emissiveMap={scale} emissive="#ffffff" emissiveIntensity={0.55} transparent roughness={0.42} metalness={0.7} />
      </mesh>
    </group>
  </group>
}

function mix(group: THREE.Group, t: number) {
  group.position.lerpVectors(a.position, b.position, t)
  group.quaternion.slerpQuaternions(a.quaternion, b.quaternion, t)
  group.scale.setScalar(THREE.MathUtils.lerp(a.scale, b.scale, t))
}
