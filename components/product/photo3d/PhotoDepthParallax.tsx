// components/product/photo3d/PhotoDepthParallax.tsx
//
// FREE, zero-setup "living photo" 3D effect (Route A from the proposal).
// Keeps your real product photo and fakes depth so the image parallaxes
// as the pointer moves — like Apple's "spatial" photos.
//
// - No external service, no per-model cost, no new dependencies.
// - Works with ANY image immediately: depth is estimated in-shader from
//   luminance + a radial center-bias (bright, centered food pops forward).
// - Optionally pass `depthSrc` (a free Depth-Anything / MiDaS depth map)
//   for a much stronger, more accurate effect.
//
// This is a standalone preview component. It does NOT modify ARViewer.tsx.

'use client'

import { Suspense, useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'

const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

// 1x1 gray PNG — a valid, cache-friendly placeholder for the depth slot
// when no real depth map is supplied (uHasDepth = 0 makes it unused anyway).
const PLACEHOLDER_DEPTH =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='

const FRAG = /* glsl */ `
  uniform sampler2D uMap;
  uniform sampler2D uDepth;
  uniform float uHasDepth;
  uniform vec2  uPointer;
  uniform float uStrength;
  uniform float uTime;
  uniform float uMotion;
  varying vec2 vUv;

  // Rough depth from the photo itself: brighter + more central = closer.
  float pseudoDepth(vec2 uv) {
    vec3 c = texture2D(uMap, uv).rgb;
    float lum = dot(c, vec3(0.299, 0.587, 0.114));
    vec2 p = uv - 0.5;
    float radial = clamp(1.0 - dot(p, p) * 2.2, 0.0, 1.0);
    return mix(radial, lum, 0.45);
  }

  void main() {
    float d = mix(pseudoDepth(vUv), texture2D(uDepth, vUv).r, uHasDepth);
    // gentle hands-free drift so the effect reads even without pointer input
    vec2 drift = vec2(sin(uTime * 0.6), cos(uTime * 0.5)) * 0.30 * uMotion;
    vec2 shift = (uPointer + drift) * (d - 0.5) * uStrength;
    gl_FragColor = texture2D(uMap, vUv + shift);
  }
`

function ParallaxPlane({
  src,
  depthSrc,
  strength,
}: {
  src: string
  depthSrc?: string
  strength: number
}) {
  const map = useTexture(src)
  const depthMap = useTexture(depthSrc ?? PLACEHOLDER_DEPTH)
  const cur = useRef(new THREE.Vector2(0, 0))
  const { viewport } = useThree()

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
        uPointer: { value: new THREE.Vector2(0, 0) },
        uStrength: { value: strength },
        uTime: { value: 0 },
        uMotion: { value: 1 },
      },
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, depthMap, depthSrc, strength])

  useEffect(() => {
    const reduce =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    material.uniforms.uMotion.value = reduce ? 0 : 1
  }, [material])

  useFrame((state, dt) => {
    cur.current.lerp(state.pointer, 0.07)
    material.uniforms.uPointer.value.copy(cur.current)
    material.uniforms.uTime.value += dt
  })

  const fit = Math.min(viewport.width / aspect, viewport.height) * 0.92

  return (
    <mesh scale={[fit, fit, 1]}>
      <planeGeometry args={[aspect, 1]} />
      <primitive object={material} attach="material" />
    </mesh>
  )
}

export default function PhotoDepthParallax({
  src,
  depthSrc,
  strength = 0.09,
}: {
  src: string
  depthSrc?: string
  strength?: number
}) {
  return (
    <Canvas
      camera={{ position: [0, 0, 4], fov: 40, near: 0.1, far: 100 }}
      dpr={[1, 2]}
      gl={{ antialias: true }}
    >
      <Suspense fallback={null}>
        <ParallaxPlane key={src} src={src} depthSrc={depthSrc} strength={strength} />
      </Suspense>
    </Canvas>
  )
}
