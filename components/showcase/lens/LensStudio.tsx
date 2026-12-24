'use client'

import { Environment, Lightformer } from '@react-three/drei'
import { useEffect, useMemo } from 'react'
import * as THREE from 'three'

import { LENS_ORANGE } from './lensMaterials'

/**
 * Props the surrounding <Canvas> needs for this studio to look as tuned:
 *
 *   <Canvas
 *     frameloop="demand"
 *     dpr={[1, 2]}
 *     gl={LENS_GL}
 *     onCreated={configureLensRenderer}
 *     camera={{ fov: 24, near: 0.05, far: 60 }}
 *   />
 *
 * Fiber's defaults (sRGB output, ACES filmic tone mapping) are what the materials were
 * tuned against; `configureLensRenderer` only pins exposure and a transparent clear.
 */
export const LENS_GL = {
  antialias: true,
  alpha: true,
  premultipliedAlpha: true,
  powerPreference: 'high-performance',
} as const

export const LENS_EXPOSURE = 1.0
/** Intensity of the hemisphere fill that lights white parts (the dome housing). */
const HEMISPHERE_FILL = 1.46

export function configureLensRenderer({ gl }: { gl: THREE.WebGLRenderer }) {
  gl.toneMapping = THREE.ACESFilmicToneMapping
  gl.toneMappingExposure = LENS_EXPOSURE
  gl.outputColorSpace = THREE.SRGBColorSpace
  gl.setClearColor(0x000000, 0)
}

export type LensStudioProps = {
  /** Scales the whole environment. */
  intensity?: number
  /** Cube face size of the generated environment. */
  resolution?: number
}

/**
 * A dark product-photography set, baked once into a single prefiltered environment
 * map: a long overhead strip (the highlight that runs down the barrel and across every
 * glass surface), a tall side strip, a low fill, a cool rim from behind and one small
 * orange kicker. Two direct lights add a crisp specular edge the blurred environment
 * cannot. The lens is assumed near the origin with its axis roughly along Z.
 */
/**
 * Feathered falloff for the softboxes. The environment cube is rendered without
 * antialiasing, so a hard-edged card shows its texels in a mirror-like surface; a soft
 * edge is also simply what a diffused softbox looks like in glass.
 */
function createSoftboxMap(size = 64, feather = 0.3, panes = 1) {
  const data = new Uint8Array(size * size * 4)
  // With panes > 1 the card is split by dark glazing bars into a window.
  const edge = (t: number) => {
    const local = (t * panes) % 1
    return THREE.MathUtils.smoothstep(Math.min(local, 1 - local), 0, feather)
  }
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const v = Math.round(255 * edge((x + 0.5) / size) * edge((y + 0.5) / size))
      data.set([v, v, v, 255], (y * size + x) * 4)
    }
  }
  const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat)
  texture.magFilter = THREE.LinearFilter
  texture.minFilter = THREE.LinearFilter
  texture.needsUpdate = true
  return texture
}

export function LensStudio({ intensity = 1, resolution = 512 }: LensStudioProps) {
  const soft = useMemo(() => createSoftboxMap(), [])
  const windowMap = useMemo(() => createSoftboxMap(64, 0.12, 2), [])
  useEffect(
    () => () => {
      soft.dispose()
      windowMap.dispose()
    },
    [soft, windowMap],
  )
  return (
    <>
      <Environment resolution={resolution} frames={1} environmentIntensity={intensity}>
        <color attach="background" args={['#020203']} />
        {/* Along-axis strips: each draws one long highlight down the barrel. */}
        <Lightformer form="rect" map={soft} intensity={7} color="#ffffff" position={[-0.5, 7, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[2.4, 14, 1]} />
        <Lightformer form="rect" map={soft} intensity={5} color="#f3f6ff" position={[-7, 2.2, 0]} scale={[13, 1.3, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" map={soft} intensity={3.5} color="#dfe8ff" position={[-6.5, -2.6, 0]} scale={[11, 0.35, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" map={soft} intensity={4} color="#eef2ff" position={[7, 2.6, 0]} scale={[12, 0.8, 1]} target={[0, 0, 0]} />
        {/*
          Rim strips. Four tall verticals stand at the corners of the set, beyond each end
          of the lens (x = +-5.2, z = +-7.4). From any three-quarter view two of them sit
          behind the lens and graze both sides of the barrel, which is what separates a
          black anodised outline from a near-black page; the other two are in front and
          become the strip reflections in the glass.
        */}
        <Lightformer form="rect" map={soft} intensity={11} color="#ffffff" position={[5.2, -0.5, 7.4]} scale={[1.5, 11, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" map={soft} intensity={9} color="#f2f5ff" position={[-5.2, -0.5, 7.4]} scale={[0.8, 11, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" map={soft} intensity={11} color="#ffffff" position={[5.2, -0.5, -7.4]} scale={[1.3, 11, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" map={soft} intensity={9} color="#dfe9ff" position={[-5.2, -0.5, -7.4]} scale={[0.8, 11, 1]} target={[0, 0, 0]} />
        {/* Softboxes facing each end: the broad shapes the front dome and the rear element mirror. */}
        <Lightformer form="rect" map={soft} intensity={4} color="#f2f5ff" position={[-3.5, 4.5, 8.5]} scale={[4.5, 2.4, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" map={soft} intensity={4} color="#f2f5ff" position={[2.5, 4.8, -8.5]} scale={[4.5, 2.4, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" map={soft} intensity={9} color="#ffffff" position={[1.5, -5, 8]} scale={[8, 1, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" map={soft} intensity={9} color="#ffffff" position={[-1.5, -5, -8]} scale={[8, 1, 1]} target={[0, 0, 0]} />
        {/* Dim annular fills facing each end (name ring, mount face): hollow, because whoever looks
            straight down the axis is what the glass would mirror there. And one from below. */}
        <Lightformer form="ring" intensity={0.22} color="#aab4c8" position={[0, 0, 12]} scale={9} target={[0, 0, 0]} />
        <Lightformer form="ring" intensity={0.22} color="#aab4c8" position={[0, 0, -12]} scale={9} target={[0, 0, 0]} />
        <Lightformer form="rect" map={soft} intensity={0.45} color="#8a93a6" position={[0, -8, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[14, 14, 1]} />
        {/* One window: four panes high on the front-right, the reflection that makes the bubble read as a dome in a room. */}
        <Lightformer form="rect" map={windowMap} intensity={5} color="#eef3ff" position={[6.5, 7.5, 8.5]} scale={[5, 5, 1]} target={[0, 0, 0]} />
        {/* The one accent: a small orange kicker low on the far flank. */}
        <Lightformer form="circle" intensity={9} color={LENS_ORANGE} position={[7, -3.2, 1.5]} scale={1.5} target={[0, 0, 0]} />
      </Environment>
      {/* Both direct lights sit on the far (+X) side of the lens from the page's cameras, low and
          high, so they only ever graze it: a hard rim along the shadow-side outline. */}
      {/* Broad shadowless fill. Black anodising and glass barely answer to it (no albedo); a
          white housing gets the smooth near-white to light-grey gradient of a product shot. */}
      <hemisphereLight args={['#ffffff', '#aeb4c2', HEMISPHERE_FILL]} />
      <directionalLight position={[6, -2.5, 6.5]} intensity={2.2} color="#eaf0ff" />
      <directionalLight position={[6.5, 3, -6]} intensity={2.0} color="#ffffff" />
    </>
  )
}
