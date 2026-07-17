// components/product/photo3d/PhotoRelief.tsx
//
// FREE, zero-setup relief / displaced-mesh 3D effect (Route A, "true 3D" flavour).
// The photo is mapped onto a finely-subdivided plane whose vertices are pushed
// forward by estimated depth, then the mesh sways gently so you SEE the relief
// (more literally 3D than the parallax card, at the cost of some edge stretch).
//
// - No external service, no per-model cost, no new dependencies.
// - Depth estimated in-shader from luminance + radial center-bias.
// - Optionally pass `depthSrc` (a free Depth-Anything / MiDaS depth map) for
//   a cleaner, more accurate relief.
// - Also tilts subtly toward the pointer for an interactive feel.
//
// This is a standalone preview component. It does NOT modify ARViewer.tsx.

'use client'

import { Suspense, useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'

const PLACEHOLDER_DEPTH =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='

const VERT = /* glsl */ `
  uniform sampler2D uMap;
  uniform sampler2D uDepth;
  uniform float uHasDepth;
  uniform float uDepthScale;
  varying vec2 vUv;

  float pseudoDepth(vec2 uv) {
    vec3 c = texture2D(uMap, uv).rgb;
    float lum = dot(c, vec3(0.299, 0.587, 0.114));
    vec2 p = uv - 0.5;
    float radial = clamp(1.0 - dot(p, p) * 2.2, 0.0, 1.0);
    return mix(radial, lum, 0.45);
  }

  void main() {
    vUv = uv;
    float d = mix(pseudoDepth(uv), texture2D(uDepth, uv).r, uHasDepth);
    vec3 pos = position;
    pos.z += (d - 0.5) * uDepthScale;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`

const FRAG = /* glsl */ `
  uniform sampler2D uMap;
  varying vec2 vUv;
  void main() {
    gl_FragColor = texture2D(uMap, vUv);
  }
`

function ReliefPlane({
  src,
  depthSrc,
  depthScale,
}: {
  src: string
  depthSrc?: string
  depthScale: number
}) {
  const map = useTexture(src)
  const depthMap = useTexture(depthSrc ?? PLACEHOLDER_DEPTH)
  const group = useRef<THREE.Group>(null)
  const motion = useRef(1)
  const { viewport } = useThree()

  useEffect(() => {
    motion.current =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 0
        : 1
  }, [])

  const aspect = useMemo(() => {
    map.colorSpace = THREE.SRGBColorSpace
    map.wrapS = map.wrapT = THREE.ClampToEdgeWrapping
    map.minFilter = THREE.LinearFilter
    map.needsUpdate = true
    const img = map.image as { width?: number; height?: number } | undefined
    return img?.width && img?.height ? img.width / img.height : 1
  }, [map])

  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms: {
        uMap: { value: map },
        uDepth: { value: depthMap },
        uHasDepth: { value: depthSrc ? 1 : 0 },
        uDepthScale: { value: depthScale },
      },
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, depthMap, depthSrc, depthScale])

  useFrame((state) => {
    if (!group.current) return
    const t = state.clock.elapsedTime
    const m = motion.current
    group.current.rotation.y = Math.sin(t * 0.6) * 0.28 * m + state.pointer.x * 0.25
    group.current.rotation.x = Math.sin(t * 0.8) * 0.06 * m - state.pointer.y * 0.18
  })

  const fit = Math.min(viewport.width / aspect, viewport.height) * 0.9

  return (
    <group ref={group}>
      <mesh scale={[fit, fit, fit]}>
        <planeGeometry args={[aspect, 1, 240, 240]} />
        <primitive object={material} attach="material" />
      </mesh>
    </group>
  )
}

export default function PhotoRelief({
  src,
  depthSrc,
  depthScale = 0.38,
}: {
  src: string
  depthSrc?: string
  depthScale?: number
}) {
  return (
    <Canvas
      camera={{ position: [0, 0, 3.4], fov: 40, near: 0.1, far: 100 }}
      dpr={[1, 2]}
      gl={{ antialias: true }}
    >
      <Suspense fallback={null}>
        <ReliefPlane key={src} src={src} depthSrc={depthSrc} depthScale={depthScale} />
      </Suspense>
    </Canvas>
  )
}
