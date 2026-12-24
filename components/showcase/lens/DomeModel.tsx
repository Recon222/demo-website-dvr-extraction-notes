'use client'

import { useGLTF } from '@react-three/drei'
import { type ThreeElements, useFrame, useThree } from '@react-three/fiber'
import { type RefObject, useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'

import { DOME_IR, createDomeMaterials } from './domeMaterials'
import { LensModel, type LensState } from './LensModel'

export const DOME_URL = '/showcase/lens/dome.glb'

export type DomeState = LensState & {
  /** IR illuminator level: 0 = LEDs dark, 1 = full dull-red glow. */
  ir?: number
}

export type DomeModelProps = Omit<ThreeElements['group'], 'ref'> & {
  ref?: React.Ref<THREE.Group>
  iris?: number
  zoom?: number
  focus?: number
  ir?: number
  /** Mutable state read before every rendered frame; values here win over the props. */
  state?: RefObject<DomeState | null>
  /** Show the PoE pigtail leaving the back box. */
  pigtail?: boolean
  /** Called once both the dome and its lens module are in the scene graph. */
  onLoaded?: () => void
}

// renderOrder: lens glass uses 10..17; LED epoxy and glow, then the bubble's inner and
// outer surface, draw after it.
const ORDER = { IrLedLenses: 20, IrGlow: 21, Bubble_Inner: 30, Bubble_Outer: 31 } as const

/**
 * The bubble is a hemisphere on a skirt whose mirror-like reflections cannot live with 8-bit quantised
 * normals; the build script records the sphere on the node and they are rebuilt here.
 */
function restoreBubbleNormals(shell: THREE.Mesh) {
  const centreData = shell.userData.sphere_centre as number[] | undefined
  if (!centreData) return
  const centre = new THREE.Vector3().fromArray(centreData)
  const axis = new THREE.Vector3().fromArray(shell.userData.sphere_axis as number[])
  const position = shell.geometry.getAttribute('position')
  const normals = new Float32Array(position.count * 3)
  const p = new THREE.Vector3()
  for (let i = 0; i < position.count; i++) {
    p.fromBufferAttribute(position, i).applyMatrix4(shell.matrixWorld).sub(centre)
    // Below the equator the bubble is a straight skirt: its normal is radial from the axis.
    const along = p.dot(axis)
    if (along < 0) p.addScaledVector(axis, -along)
    p.normalize()
    normals.set([p.x, p.y, p.z], i * 3)
  }
  const geometry = shell.geometry.clone()
  geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3))
  geometry.deleteAttribute('tangent')
  shell.geometry = geometry
}

/**
 * Vandal-dome camera with the varifocal lens as its module. The group's local frame is
 * the lens frame, exactly as LensModel's: origin at the iris plane, +Z out of the front
 * element. The housing is tilted round it (see DOME_SPEC).
 */
export function DomeModel({ ref, iris = 0, zoom = 0, focus = 0, ir = 0, state, pigtail = true, onLoaded, ...props }: DomeModelProps) {
  const gltf = useGLTF(DOME_URL, false, true)
  const invalidate = useThree((s) => s.invalidate)

  const materials = useMemo(() => createDomeMaterials(), [])
  useEffect(() => () => materials.dispose(), [materials])

  const scene = useMemo(() => {
    const root = gltf.scene.clone(true)
    root.updateMatrixWorld(true)
    root.traverse((node) => {
      if (!(node instanceof THREE.Mesh)) return
      const name = (node.material as THREE.Material).name
      const next = materials.byName[name]
      if (!next) throw new Error(`dome.glb uses unknown material "${name}"`)
      if (node.name === 'Bubble_Inner') node.material = materials.bubbleInner
      // only the sensor's cover glass keeps a material that answers to light
      else if (node.parent?.name === 'CameraBlock' || node.name === 'CameraBlock') node.material = name === 'Sensor' ? next : materials.cameraBlock
      else node.material = next
      const order = ORDER[node.name as keyof typeof ORDER]
      if (order) node.renderOrder = order
      if (node.name.startsWith('Bubble_')) restoreBubbleNormals(node)
    })
    return root
  }, [gltf, materials])

  const applied = useRef(NaN)
  const applyIr = useMemo(
    () => (value: number) => {
      if (value === applied.current) return
      applied.current = value
      const level = THREE.MathUtils.clamp(value, 0, 1)
      materials.die.emissiveIntensity = level * DOME_IR.DIE_EMISSIVE
      materials.glow.opacity = level * DOME_IR.GLOW_OPACITY
    },
    [materials],
  )

  useLayoutEffect(() => {
    applied.current = NaN
    applyIr(state?.current?.ir ?? ir)
    const cable = scene.getObjectByName('Pigtail')
    if (cable) cable.visible = pigtail
    invalidate()
  }, [applyIr, ir, state, pigtail, scene, invalidate])

  // envMapIntensity only scales a material's own envMap, so the clear shells are handed
  // the studio's map explicitly (the same texture; still one environment).
  const boundEnvironment = useRef<THREE.Texture | null>(null)
  useFrame(({ scene: root }) => {
    if (state?.current?.ir !== undefined) applyIr(state.current.ir)
    if (root.environment === boundEnvironment.current) return
    boundEnvironment.current = root.environment
    for (const shell of materials.shells) {
      shell.envMap = root.environment
      shell.needsUpdate = true
    }
  })

  return (
    <group ref={ref} {...props}>
      <primitive object={scene} />
      <LensModel iris={iris} zoom={zoom} focus={focus} state={state} cable={false} onLoaded={onLoaded} />
    </group>
  )
}

export const preloadDome = () => useGLTF.preload(DOME_URL, false, true)
