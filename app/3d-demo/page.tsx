// app/3d-demo/page.tsx
//
// PREVIEW / APPROVAL HARNESS — not linked from the site, does NOT touch ARViewer.
// Visit /3d-demo to compare the two FREE photo-to-3D ideas on real menu photos
// and decide which one to wire into the product page.

'use client'

import { useState } from 'react'
import dynamic from 'next/dynamic'

const PhotoDepthParallax = dynamic(
  () => import('@/components/product/photo3d/PhotoDepthParallax'),
  { ssr: false, loading: () => <PreviewSkeleton /> },
)
const PhotoRelief = dynamic(
  () => import('@/components/product/photo3d/PhotoRelief'),
  { ssr: false, loading: () => <PreviewSkeleton /> },
)

function PreviewSkeleton() {
  return (
    <div className="flex h-full w-full items-center justify-center text-sm text-white/40">
      Loading preview…
    </div>
  )
}

const ITEMS = [
  { name: 'Angry Bull', src: '/burgers/beef/Angry-Bull_12euros.webp' },
  { name: 'Smookie Beefy BBQ', src: '/burgers/beef/Smookie-Beefy-BBQ_13euros.webp' },
  { name: 'Foodie Bomber', src: '/burgers/chicken/Foodie-Bomber-13euros.webp' },
  { name: 'Cheese Burger', src: '/burgers/beef/Cheese-Burger_7euros.webp' },
]

export default function Demo3DPage() {
  const [src, setSrc] = useState(ITEMS[0].src)

  return (
    <main className="min-h-screen bg-background text-white">
      <div className="mx-auto max-w-6xl px-5 py-12">
        <header className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            Preview · Free photo → 3D
          </p>
          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">Pick the effect you want</h1>
          <p className="mt-3 max-w-2xl text-sm text-white/70">
            Both options below are 100% free, need no external service, and keep your real photo.
            Move your cursor over a preview to feel the depth. This page is a sandbox — it does
            not change the live product viewer. Tell me which one you approve and I&apos;ll wire
            it in.
          </p>
        </header>

        {/* image picker */}
        <div className="mb-8 flex flex-wrap gap-2">
          {ITEMS.map((item) => {
            const active = item.src === src
            return (
              <button
                key={item.src}
                type="button"
                onClick={() => setSrc(item.src)}
                className={
                  'rounded-full px-4 py-2 text-sm font-semibold transition ' +
                  (active
                    ? 'bg-primary text-black'
                    : 'border border-white/10 bg-white/5 text-white/80 hover:bg-white/10')
                }
              >
                {item.name}
              </button>
            )
          })}
        </div>

        {/* the two options */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Option 1 */}
          <section className="rounded-3xl border border-primary/40 bg-white/5 p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">Option 1 — Living Photo</h2>
                <p className="text-xs text-white/60">Parallax / 2.5D · keeps the exact photo</p>
              </div>
              <span className="rounded-full bg-primary px-3 py-1 text-xs font-bold text-black">
                Recommended
              </span>
            </div>
            <div className="relative h-[440px] w-full cursor-crosshair overflow-hidden rounded-2xl bg-black/30">
              <PhotoDepthParallax key={'a-' + src} src={src} strength={0.09} />
            </div>
            <p className="mt-3 text-xs text-white/55">
              The photo subtly shifts with depth as you move — most photoreal, since nothing is
              re-rendered. No AR (it&apos;s a flat card that fakes depth).
            </p>
          </section>

          {/* Option 2 */}
          <section className="rounded-3xl border border-white/10 bg-white/5 p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">Option 2 — Relief</h2>
                <p className="text-xs text-white/60">Displaced mesh · literal, turning depth</p>
              </div>
              <span className="rounded-full border border-white/15 px-3 py-1 text-xs font-semibold text-white/70">
                More 3D
              </span>
            </div>
            <div className="relative h-[440px] w-full cursor-crosshair overflow-hidden rounded-2xl bg-black/30">
              <PhotoRelief key={'b-' + src} src={src} depthScale={0.38} />
            </div>
            <p className="mt-3 text-xs text-white/55">
              The image is pushed into real geometry that gently turns, so you actually see the
              relief. Slightly stretches at the edges on busy photos.
            </p>
          </section>
        </div>

        {/* how it works / free note */}
        <section className="mt-10 rounded-3xl border border-white/10 bg-white/5 p-6 text-sm text-white/70">
          <h3 className="mb-2 text-base font-bold text-white">Why this is free</h3>
          <p className="mb-3">
            Depth is estimated right in the shader from the photo&apos;s brightness and a
            center-bias — no AI service, no per-model cost, no new dependencies (it reuses the
            three.js / react-three-fiber the site already ships).
          </p>
          <p>
            Want it sharper? Generate a free depth map for any image with{' '}
            <span className="text-primary">Depth Anything V2</span> (Hugging Face demo, no signup),
            save it beside the photo as e.g. <code className="text-primary">Angry-Bull-depth.png</code>,
            and pass <code className="text-primary">depthSrc</code> — the same components will use it
            automatically for a stronger, cleaner effect.
          </p>
        </section>
      </div>
    </main>
  )
}
