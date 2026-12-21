"use client"

import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { useState, ViewTransition } from "react"

import { Slideshow } from "@/components/slideshow"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

export function Lightbox({ src, alt, onClose }: { src: string | null; alt: string; onClose: () => void }) {
  return (
    <Dialog open={src !== null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-4xl p-2 sm:max-w-4xl">
        <DialogTitle className="sr-only">{alt}</DialogTitle>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {src && <img src={src} alt={alt} className="max-h-[82vh] w-full rounded-lg object-contain" />}
      </DialogContent>
    </Dialog>
  )
}

export function Gallery({ images, alt }: { images: string[]; alt: string }) {
  const [open, setOpen] = useState<string | null>(null)
  if (!images.length) return null
  return (
    <>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {images.map((src, i) => (
          <button key={i} type="button" onClick={() => setOpen(src)} className="aspect-square overflow-hidden rounded-xl" aria-label={`Enlarge photo ${i + 1} of ${alt}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={`${alt} ${i + 1}`} loading="lazy" className="size-full object-cover transition-transform duration-500 ease-out-expo hover:scale-105" />
          </button>
        ))}
      </div>
      <Lightbox src={open} alt={alt} onClose={() => setOpen(null)} />
    </>
  )
}

export type Tile = { src: string; name: string }

/** Full-screen hero for package and tour pages: the animated cover photos with the title, plus up to four named photos (a block beside it on desktop, a strip on phones, which stops above the bottom bar). Fewer than two tiles and the cover takes the full width. */
export function DetailHero({ vt, images, back, eyebrow, title, sub, price, unit, chips, tiles }: { vt: string; images: string[]; back: { href: string; label: string }; eyebrow: string; title: string; sub?: string; price?: string; unit: string; chips: string[]; tiles: Tile[] }) {
  const [zoom, setZoom] = useState<string | null>(null)
  const split = tiles.length >= 2
  return (
    <>
      <section className={cn("grid min-h-[430px] grid-rows-[1fr_auto] gap-1 text-white supports-[height:1svh]:min-h-[calc(100svh-4.5rem)] lg:grid-rows-1 lg:supports-[height:1svh]:min-h-svh", split && "lg:grid-cols-[1fr_34%]")}>
        <div className="relative flex items-end overflow-hidden bg-deep">
          <ViewTransition name={vt} share="morph" default="none">
            <Slideshow images={images} alt={title} zoom eager dots interval={6000} className="absolute inset-0" dotsClassName="top-20 bottom-auto right-4 sm:top-auto sm:right-6 sm:bottom-6" />
          </ViewTransition>
          <div className="absolute inset-0 bg-linear-to-t from-ink/90 via-ink/30 to-ink/40" />
          <div className="relative w-full px-4 pt-28 pb-8 sm:px-6 sm:pb-14 lg:pr-10 lg:pl-[max(1.5rem,calc((100vw-72rem)/2+1.5rem))] [@media(max-height:680px)]:pt-20 [@media(max-height:680px)]:pb-5">
            <Link href={back.href} aria-label={back.label} className="-ml-3 mb-4 grid size-11 place-items-center rounded-full transition-colors hover:bg-white/15"><ArrowLeft className="size-5" /></Link>
            <p className="rise text-sm font-semibold tracking-[0.22em] text-white/85 uppercase">{eyebrow}</p>
            <h1 className="rise mt-3 max-w-3xl font-display text-[2.75rem] sm:text-6xl xl:text-7xl" style={{ ["--delay" as string]: "90ms" }}>{title}</h1>
            {sub && <p className="rise mt-4 max-w-xl text-lg text-white/90 sm:text-xl max-lg:[@media(max-height:680px)]:hidden" style={{ ["--delay" as string]: "180ms" }}>{sub}</p>}
            <div className="rise mt-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 sm:justify-start" style={{ ["--delay" as string]: "270ms" }}>
              {price && (
                <p className="leading-tight">
                  <span className="block text-xs font-semibold tracking-[0.14em] text-white/75 uppercase">Starting from</span>
                  <span className="font-display text-4xl text-sun">{price}</span> <span className="text-sm text-white/75">{unit}</span>
                </p>
              )}
              <div className="flex flex-wrap gap-2">{chips.map((c) => <span key={c} className="rounded-full border border-white/50 bg-white/10 px-3.5 py-1 text-sm font-medium backdrop-blur-md">{c}</span>)}</div>
            </div>
          </div>
        </div>
        {split && (
          <div className={cn("grid auto-cols-fr grid-flow-col gap-1 lg:auto-rows-fr lg:grid-flow-row", tiles.length === 4 && "lg:grid-cols-2")}>
            {tiles.slice(0, 4).map((s) => (
              <button key={s.src} type="button" onClick={() => setZoom(s.src)} aria-label={`Enlarge photo of ${s.name}`} className="group relative h-24 overflow-hidden bg-deep text-left sm:h-36 lg:h-auto">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.src} alt="" className="absolute inset-0 size-full object-cover transition-transform duration-700 ease-out-expo group-hover:scale-105" />
                <span className="absolute inset-0 bg-linear-to-t from-ink/85 via-ink/5 to-ink/35" />
                <span className="absolute inset-x-0 bottom-0 line-clamp-2 p-2 text-[0.6875rem] leading-tight font-semibold sm:p-3 sm:text-sm lg:p-5 lg:text-lg lg:leading-snug">{s.name}</span>
              </button>
            ))}
          </div>
        )}
      </section>
      <Lightbox src={zoom} alt={title} onClose={() => setZoom(null)} />
    </>
  )
}
