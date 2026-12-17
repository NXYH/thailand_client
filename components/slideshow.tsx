"use client"

import { useEffect, useState } from "react"

import { cn } from "@/lib/utils"

// Stable per-image-set jitter so a grid of cards doesn't flip in lockstep.
const jitter = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % 1800

/** Cross-fading auto slideshow. Fills its box; pass size classes via className. Stays still with reduced motion. */
export function Slideshow({ images, alt, className, imgClassName, interval = 4500, zoom, dots, labels, eager, dotsClassName, hoverPlay }: {
  images: string[]
  alt: string
  className?: string
  imgClassName?: string
  interval?: number
  zoom?: boolean // slow Ken Burns drift
  dots?: boolean
  labels?: string[] // caption per slide, shown with the dots
  eager?: boolean
  dotsClassName?: string
  hoverPlay?: boolean // with a mouse, advance faster while hovered
}) {
  const n = images.length
  const [i, setI] = useState(0)
  const [far, setFar] = useState(1) // slides up to here are mounted, so later photos download just before they show
  const at = n ? i % n : 0
  const key = images.join()
  const [over, setOver] = useState(false)
  const go = (k: number) => { setI(k); setFar((f) => Math.max(f, k + 1)) }

  useEffect(() => {
    if (n < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const fast = hoverPlay && over && matchMedia("(hover: hover)").matches
    const id = setInterval(() => !document.hidden && go((i + 1) % n), fast ? 1400 : interval + jitter(key))
    return () => clearInterval(id)
  }, [n, interval, key, i, hoverPlay, over]) // `i` restarts the timer after a manual pick

  if (!n) return <span className={cn("block bg-primary/10", className)} />
  return (
    <div className={cn("relative overflow-hidden", className)} onPointerEnter={hoverPlay ? () => setOver(true) : undefined} onPointerLeave={hoverPlay ? () => setOver(false) : undefined}>
      {images.map((src, k) => k <= far && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={k}
          src={src}
          alt={k === at ? alt : ""}
          aria-hidden={k !== at}
          loading={eager ? undefined : "lazy"}
          fetchPriority={eager && k === 0 ? "high" : undefined}
          className={cn("absolute inset-0 size-full object-cover transition-opacity duration-1000 ease-in-out", k === at ? "opacity-100" : "opacity-0", zoom && "slide-zoom", imgClassName)}
        />
      ))}
      {(dots || labels) && n > 1 && (
        <div className={cn("absolute right-3 bottom-3 z-10 flex items-center gap-2 rounded-full bg-black/40 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm", dotsClassName)}>
          {labels?.[at] && <span aria-live="polite">{labels[at]}</span>}
          {images.map((_, k) => (
            <button key={k} type="button" aria-label={`Show photo ${k + 1}`} aria-current={k === at} onClick={(e) => { e.preventDefault(); go(k) }} className={cn("relative size-2 rounded-full transition-all after:absolute after:-inset-2.5", k === at ? "w-5 bg-white" : "bg-white/55 hover:bg-white/80")} />
          ))}
        </div>
      )}
    </div>
  )
}
