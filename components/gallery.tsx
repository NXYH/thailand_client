"use client"

import { Images } from "lucide-react"
import { useState, ViewTransition } from "react"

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

// How the photos after the first share the right half of the desktop mosaic, by total count.
const SPANS: Record<number, string[]> = { 2: ["sm:col-span-2 sm:row-span-2"], 3: ["sm:col-span-2", "sm:col-span-2"], 4: ["sm:col-span-2", "", ""], 5: ["", "", "", ""] }

/** Detail page hero: a swipeable strip on a phone, a mosaic from sm up. Every photo opens full size. `vt` morphs the first photo from the card it came from. */
export function Mosaic({ images, alt, vt }: { images: string[]; alt: string; vt?: string }) {
  const [open, setOpen] = useState<string | null>(null)
  const pics = images.slice(0, 5)
  const n = pics.length
  if (!n) return <div className="aspect-[16/9] rounded-3xl bg-secondary sm:aspect-[21/9]" />
  const tile = (src: string, i: number, cls: string) => {
    const btn = (
      <button key={i} type="button" onClick={() => setOpen(src)} aria-label={`Enlarge photo ${i + 1} of ${alt}`} className={cn("group relative shrink-0 snap-center overflow-hidden bg-secondary", cls)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={i === 0 ? alt : ""} loading={i === 0 ? undefined : "lazy"} className="size-full object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.04]" />
      </button>
    )
    return i === 0 && vt ? <ViewTransition key={i} name={vt} share="morph" default="none">{btn}</ViewTransition> : btn
  }
  return (
    <div className="relative">
      <div className={cn("-mx-4 flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:grid sm:h-[26rem] sm:grid-cols-4 sm:grid-rows-2 sm:overflow-hidden sm:rounded-3xl sm:px-0 lg:h-[30rem]", n === 1 && "sm:grid-cols-1 sm:grid-rows-1")}>
        {pics.map((src, i) => tile(src, i, cn("aspect-[4/3] w-[88%] rounded-3xl sm:aspect-auto sm:w-auto sm:rounded-none", n === 1 && "w-full", i === 0 ? n > 1 && "sm:col-span-2 sm:row-span-2" : SPANS[n]?.[i - 1])))}
      </div>
      {n > 1 && (
        <span className="pointer-events-none absolute right-3 bottom-3 flex items-center gap-1.5 rounded-full bg-ink/70 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm sm:right-4 sm:bottom-4">
          <Images className="size-3.5" /> {n} photos
        </span>
      )}
      <Lightbox src={open} alt={alt} onClose={() => setOpen(null)} />
    </div>
  )
}
