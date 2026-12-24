'use client'

import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import manifest from '@/public/showcase/lens/parts.json'
import { dealParts, DESKTOP, MOBILE, partPoses, rigAt, type Part, type RigPose } from './pose'
import { makeMaterials } from './materials'
import { lens } from './store'

// React Three Fiber 9.8 still constructs a THREE.Clock, which three r183+ reports
// as deprecated on every page load. Nothing here can avoid that call, so that
// one notice is dropped; every other message from three is passed through.
THREE.setConsoleFunction((type, message, ...rest) => {
  if (typeof message === 'string' && message.includes('Clock: This module has been deprecated')) return
  const print = type === 'error' ? console.error : type === 'warn' ? console.warn : console.log
  print(message, ...rest)
})

const MODEL = '/showcase/lens/lens.glb'
const parts = manifest.parts as Part[]
// A long lens on the scene: the front of the barrel is a fifth of the way to the
// camera when the lens is end-on, and a short one would balloon it.
const FOV = 11.5
const DISTANCE = 70
const AXIS = new THREE.Vector3(0, 0, -1)
const FORWARD = new THREE.Vector3(0, 0, 1)
const RIG_KEYS: (keyof RigPose)[] = ['x', 'y', 'fall', 'lean', 'size', 'roll', 'spread', 'aside', 'rearAside', 'light']

/** Reports where an act's group of parts is on screen, so its label can follow it. */
type CalloutSink = (act: number, x: number, y: number, show: number) => void
/** Reports the two ends of the optical axis on screen. */
type AxisSink = (x1: number, y1: number, x2: number, y2: number, show: number) => void

function Model({ onFirstFrame, onCallout, onAxis, shell }: { onFirstFrame: () => void; onCallout: CalloutSink; onAxis: AxisSink; shell: React.RefObject<HTMLDivElement | null> }) {
  const { scene } = useGLTF(MODEL)
  const { size, invalidate, camera, gl } = useThree()
  const rig = useRef<THREE.Group>(null)
  const drawn = useRef(false)
  const eased = useRef<{ rig?: RigPose; parts: Record<string, { offset: number; turn: number; aside: number }> }>({ parts: {} })

  const { nodes, plane, face, radius } = useMemo(() => {
    const materials = makeMaterials()
    scene.traverse(object => {
      const mesh = object as THREE.Mesh
      if (!mesh.isMesh) return
      const name = (mesh.material as THREE.Material).name
      const replacement = materials[name]
      if (replacement) {
        // Keep the baked maps the model shipped with: they carry the knurling,
        // the engraving and the ambient occlusion.
        const source = mesh.material as THREE.MeshStandardMaterial
        const target = replacement.clone() as THREE.MeshPhysicalMaterial
        target.name = name
        for (const map of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap'] as const) {
          if (source[map]) target[map] = source[map]
        }
        if (source.normalMap) target.normalScale.copy(source.normalScale)
        if (source.map) target.color.set('#ffffff')
        // COLOR_0 is the ambient occlusion baked per part (and, on the board's components, their colour).
        if (mesh.geometry.attributes.color) {
          target.vertexColors = true
          if (name === 'pcb_parts') target.color.set('#ffffff')
        }
        mesh.material = target
      }
    })
    const found: Record<string, { node: THREE.Object3D; x: number; y: number; z: number; turn: number }> = {}
    for (const part of parts) {
      const node = scene.getObjectByName(part.name)
      if (node) found[part.name] = { node, x: node.position.x, y: node.position.y, z: node.position.z, turn: node.rotation.z }
    }
    // The body sets the scale; the image plane is where the camera meets the phone.
    const body = (manifest as { housingRadius?: number }).housingRadius
      ?? (parts.find(part => part.name === 'zoom_barrel') ?? parts[0]).radius
    const front = parts.find(part => part.name === 'front_bezel') ?? parts.reduce((best, part) => (part.order < best.order ? part : best))
    return { nodes: found, plane: (manifest as { imagePlaneZ?: number }).imagePlaneZ ?? 0, face: front.assembledZ - front.length / 2, radius: body }
  }, [scene])

  useLayoutEffect(() => {
    // Read by `scripts/showcase/capture.mjs stats`: what the last frame cost.
    lens.info = () => ({
      drawCalls: gl.info.render.calls, triangles: gl.info.render.triangles,
      textures: gl.info.memory.textures, geometries: gl.info.memory.geometries, programs: gl.info.programs?.length ?? 0,
      pixelRatio: gl.getPixelRatio(),
    })
    lens.invalidate = invalidate
    invalidate()
    return () => { lens.invalidate = () => {} }
  }, [invalidate])
  useEffect(() => { invalidate() }, [size, invalidate])

  const direction = useMemo(() => new THREE.Vector3(), [])
  const turn = useMemo(() => new THREE.Quaternion(), [])
  const roll = useMemo(() => new THREE.Quaternion(), [])
  const point = useMemo(() => new THREE.Vector3(), [])
  const sight = useMemo(() => new THREE.Vector3(), [])
  const mid = useMemo(() => new THREE.Vector3(), [])
  const up = useMemo(() => new THREE.Vector3(), [])
  const level = useMemo(() => new THREE.Vector3(), [])
  const side = useMemo(() => new THREE.Vector3(), [])
  const away = useMemo(() => new THREE.Vector3(), [])
  const undo = useMemo(() => new THREE.Quaternion(), [])
  const aim = useMemo(() => new THREE.Quaternion(), [])

  useFrame((_, delta) => {
    const group = rig.current
    if (!group) return
    const set = lens.narrow ? MOBILE : DESKTOP
    const target = rigAt(set, lens.state)
    // The opening beat: the page opens on the whole camera in its closing pose, then lays it apart.
    if (lens.intro < 1) for (const key of RIG_KEYS) target[key] = set.close[key] + (target[key] - set.close[key]) * lens.intro
    // On a narrower stage the laid-out camera is drawn smaller, so it stays under the copy rather than on it.
    if (!lens.narrow) target.size *= 1 - (1 - Math.max(0.74, Math.min(1, size.width / 1440))) * (1 - target.aside)
    // In the tour the camera may only be as large as the room beside the copy allows.
    if (!lens.narrow && lens.clear > 0) {
      const tour = lens.state.from === 'hero' ? lens.state.mix : lens.state.to === 'close' ? 1 - lens.state.mix : lens.state.from === 'close' ? 0 : 1
      const cap = (2 * lens.clear) / (lens.phone.width * 1.2)
      if (target.size > cap) target.size += (cap - target.size) * tour
    }
    target.lean += lens.pointer.x * 2.2
    target.fall += lens.pointer.y * 1.6
    // Ease toward the target so a coarse wheel step still reads as one motion,
    // and keep asking for frames only until the lens has arrived.
    const k = drawn.current ? 1 - Math.exp(-Math.min(delta, 0.05) * 14) : 1
    let moving = false
    const current = (eased.current.rig ??= { ...target })
    for (const key of RIG_KEYS) {
      const gap = target[key] - current[key]
      current[key] += gap * k
      if (Math.abs(gap) > 0.002) moving = true
    }
    const poses = partPoses(parts, lens.acts, lens.state, current.spread, current.aside, lens.intro, current.rearAside)
    for (const pose of poses) {
      const entry = nodes[pose.name]
      if (!entry) continue
      const state = (eased.current.parts[pose.name] ??= { offset: pose.offset, turn: pose.turn, aside: pose.aside })
      const dz = pose.offset - state.offset, dr = pose.turn - state.turn, da = pose.aside - state.aside
      state.offset += dz * k
      state.turn += dr * k
      state.aside += da * k
      if (Math.abs(dz) > 0.0005 * radius || Math.abs(dr) > 0.002 || Math.abs(da) > 0.002) moving = true
    }

    const unit = (2 * DISTANCE * Math.tan(THREE.MathUtils.degToRad(FOV / 2))) / size.height
    const phone = lens.phone
    const px = phone.x + phone.width / 2 + current.x * phone.width
    const py = phone.y - lens.lift + phone.height / 2 + current.y * phone.height
    group.position.set((px - size.width / 2) * unit, -(py - size.height / 2) * unit, 0)
    const fall = THREE.MathUtils.degToRad(current.fall), lean = THREE.MathUtils.degToRad(current.lean)
    direction.set(-Math.cos(fall) * Math.cos(lean), -Math.sin(fall) * Math.cos(lean), Math.sin(lean))
    // Lean is measured from the line of sight through the phone, not from the
    // screen's normal: the phone sits off-centre, and only an axis aimed at the
    // eye puts the rings exactly around it when the lens is end-on.
    sight.set(-group.position.x, -group.position.y, DISTANCE).normalize()
    direction.applyQuaternion(aim.setFromUnitVectors(FORWARD, sight))
    turn.setFromUnitVectors(AXIS, direction)
    // Keep the camera the right way up: sunshield on top, bracket underneath.
    // Find where the model's up has gone on screen and roll it back.
    up.set(0, 1, 0).applyQuaternion(turn)
    level.set(0, 1, 0).addScaledVector(direction, -direction.y).normalize()
    const lean2 = Math.atan2(side.crossVectors(up, level).dot(direction), up.dot(level))
    roll.setFromAxisAngle(AXIS, -lean2 - THREE.MathUtils.degToRad(current.roll))
    group.quaternion.copy(turn).multiply(roll)
    group.scale.setScalar((current.size * phone.width * unit) / (2 * radius))
    // In the tour it is the camera's face, not its image plane, that is held on the phone:
    // the rig backs off along its axis by the depth of the face, so the body trails behind it.
    group.position.addScaledVector(direction, -(plane - face) * group.scale.x * current.aside)
    // Parts waiting their turn stand off the right-hand edge of the stage and slide in along the screen.
    const reach = (size.width * unit * 0.62 + radius * group.scale.x * 2.6) / group.scale.x
    away.set(1, -0.12, 0).applyQuaternion(undo.copy(group.quaternion).invert())
    for (const part of parts) {
      const entry = nodes[part.name], state = eased.current.parts[part.name]
      if (!entry || !state) continue
      entry.node.position.set(entry.x + away.x * reach * state.aside, entry.y + away.y * reach * state.aside, entry.z - state.offset + away.z * reach * state.aside)
      entry.node.rotation.z = entry.turn + state.turn
      entry.node.visible = state.aside < 0.985
    }
    if (shell.current) shell.current.style.opacity = String(Math.max(0, Math.min(1, current.light)))

    // On the landing stop each act's group of parts carries its act's name.
    const landing = (lens.state.from === 'hero' ? 1 - Math.min(1, lens.state.mix * 3) : 0) * lens.intro
    group.updateWorldMatrix(true, true)
    const toScreen = (v: THREE.Vector3) => {
      v.project(camera)
      return [((v.x + 1) / 2) * size.width, ((1 - v.y) / 2) * size.height] as const
    }
    let far = point.set(0, 0, 0)
    dealParts(parts, lens.acts).forEach((members, act) => {
      // Each act's marker sits on the axis at the middle of its group of front parts.
      const shown = members.filter(member => member.side !== 'rear' && nodes[member.name])
      if (!shown.length) return onCallout(act, 0, 0, 0)
      mid.set(0, 0, 0)
      for (const member of shown) mid.add(nodes[member.name].node.getWorldPosition(point))
      const [x, y] = toScreen(mid.multiplyScalar(1 / shown.length))
      onCallout(act, x, y, landing)
    })
    // The centreline runs from just beyond the front-most part to the image plane.
    const frontMost = parts.reduce((best, part) => (part.order < best.order ? part : best))
    far = nodes[frontMost.name].node.getWorldPosition(point)
    far.addScaledVector(direction, frontMost.length * group.scale.x * 1.4)
    const [x1, y1] = toScreen(far)
    const [x2, y2] = toScreen(mid.copy(group.position))
    onAxis(x1, y1, x2, y2, landing)

    if (moving) invalidate()
    if (!drawn.current) {
      drawn.current = true
      onFirstFrame()
    }
  })

  return <group ref={rig}>
    <primitive object={scene} position={[0, 0, -plane]} />
  </group>
}

export type LensCanvasProps = {
  onFirstFrame: () => void
  onLost: () => void
  onCallout: CalloutSink
  onAxis: AxisSink
}

/** The WebGL half of the lens. Loaded lazily, drawn only when something moves. */
export default function LensCanvas({ onFirstFrame, onLost, onCallout, onAxis }: LensCanvasProps) {
  const shell = useRef<HTMLDivElement>(null)
  const sink = useRef(onCallout)
  sink.current = onCallout
  const line = useRef(onAxis)
  line.current = onAxis
  return <div className="pb-lens-canvas" ref={shell} aria-hidden="true">
    <Canvas frameloop="demand" dpr={[1, 1.75]} flat={false}
      camera={{ fov: FOV, position: [0, 0, DISTANCE], near: 1, far: 300 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      style={{ pointerEvents: 'none' }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.25
        gl.domElement.addEventListener('webglcontextlost', event => {
          event.preventDefault()
          onLost()
        })
      }}>
      <Environment resolution={512} frames={1}>
        <color attach="background" args={['#050506']} />
        {/* Key: a long softbox overhead. Rims: two strips either side, so black barrels keep an edge on a black page. */}
        <Lightformer form="rect" intensity={6} position={[0, 10, 3]} rotation-x={Math.PI / 2} scale={[18, 6, 1]} />
        <Lightformer form="rect" intensity={5} position={[-11, 1, 3]} rotation-y={Math.PI / 2} scale={[12, 2.4, 1]} />
        <Lightformer form="rect" intensity={3.2} position={[11, 3, -2]} rotation-y={-Math.PI / 2} scale={[12, 2, 1]} />
        <Lightformer form="rect" intensity={0.7} color="#ffb98a" position={[9, -5, 4]} rotation-y={-Math.PI / 2} scale={[8, 1.2, 1]} />
        <Lightformer form="ring" intensity={4} position={[-2, 2, 13]} rotation-y={Math.PI} scale={3.6} />
        <Lightformer form="rect" intensity={1.2} position={[0, -10, 2]} rotation-x={-Math.PI / 2} scale={[20, 8, 1]} />
      </Environment>
      <directionalLight position={[-8, 10, 14]} intensity={2.2} />
      <directionalLight position={[10, -4, 8]} intensity={0.5} />
      <Model shell={shell} onFirstFrame={onFirstFrame} onCallout={(...args) => sink.current(...args)} onAxis={(...args) => line.current(...args)} />
    </Canvas>
  </div>
}

useGLTF.preload(MODEL)
