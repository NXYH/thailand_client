"use client"

import { BedDouble, ChevronDown, Clock, Utensils } from "lucide-react"
import { useRef, useState } from "react"

import { Gallery } from "@/components/gallery"
import { ItineraryMap } from "@/components/itinerary-map"
import type { Place } from "@/lib/types"
import { cn } from "@/lib/utils"

export type Stop = { label: string; title: string; place: Place; chips?: { icon: "clock" | "meal" | "bed"; text: string }[]; summary?: string; children?: Stop[] }

const ICONS = { clock: Clock, meal: Utensils, bed: BedDouble }

// Rows open on mouse hover (after a short pause, so sweeping past doesn't open everything) and stay open,
// so content above the cursor never shifts. Click/tap still toggles, for touch.
function useHoverOpen(initial: number[]) {
  const [open, setOpen] = useState(initial)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const show = (i: number) => setOpen((o) => (o.includes(i) ? o : [...o, i]))
  const toggle = (i: number) => setOpen((o) => (o.includes(i) ? o.filter((x) => x !== i) : [...o, i]))
  const hover = (i: number, onShow?: () => void) => ({
    onPointerEnter: (e: React.PointerEvent) => {
      if (e.pointerType !== "mouse") return
      clearTimeout(timer.current)
      timer.current = setTimeout(() => { show(i); onShow?.() }, 150)
    },
    onPointerLeave: () => clearTimeout(timer.current),
  })
  return { open, show, toggle, hover }
}

function RouteStrip({ names }: { names: string[] }) {
  if (!names.length) return null
  const rows: string[][] = []
  for (let i = 0; i < names.length; i += 3) rows.push(names.slice(i, i + 3))
  const dot = <span className="relative z-10 size-3.5 rounded-full border-2 border-white bg-primary shadow ring-1 ring-primary" />
  return (
    <div className="mb-8">
      {/* below sm: snake of 3 per row; odd rows reversed, joined by a U-bend */}
      <div className="px-2 sm:hidden">
        {rows.map((row, r) => {
          const rev = r % 2 === 1
          return (
            <div key={r} className={cn("relative flex h-[72px]", rev && "flex-row-reverse")}>
              {row.length > 1 && <div className={cn("absolute top-[7px] h-0.5 bg-primary/60", rev ? "right-[16.67%]" : "left-[16.67%]")} style={{ width: `${(row.length - 1) * 33.33}%` }} />}
              {r < rows.length - 1 && (
                <div className={cn("absolute top-[7px] h-[72px] w-[8.33%] border-2 border-primary/60", rev ? "left-[8.33%] rounded-l-2xl border-r-0" : "left-[83.33%] rounded-r-2xl border-l-0")} />
              )}
              {row.map((n, i) => (
                <div key={i} className="flex w-1/3 flex-col items-center gap-1.5 px-1 text-center">
                  {dot}
                  <span className="line-clamp-2 text-xs leading-tight">{n}</span>
                </div>
              ))}
            </div>
          )
        })}
      </div>
      <div className="relative hidden sm:flex">
        <div className="absolute top-[7px] h-0.5 bg-primary/60" style={{ left: `${50 / names.length}%`, right: `${50 / names.length}%` }} />
        {names.map((n, i) => (
          <div key={i} className="flex flex-1 flex-col items-center gap-1.5 px-1 text-center">
            {dot}
            <span className="line-clamp-2 text-xs leading-tight">{n}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function Body({ stop }: { stop: Stop }) {
  const sub = useHoverOpen([])
  const { place } = stop
  const text = stop.summary ?? place.description
  return (
    <div className="space-y-3 px-4 pb-4 text-sm">
      {text && <p className="text-muted-foreground">{text}</p>}
      {place.activities.length > 0 && (
        <ul className="space-y-1.5">
          {place.activities.map((a, i) => (
            <li key={i} className="flex gap-2"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />{a}</li>
          ))}
        </ul>
      )}
      <Gallery images={place.images} alt={place.name || stop.title} />
      {stop.chips && stop.chips.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {stop.chips.map((c, i) => {
            const Icon = ICONS[c.icon]
            return <span key={i} className="inline-flex items-center gap-1.5 rounded-full bg-background px-3 py-1 text-xs ring-1 ring-primary/20"><Icon className="size-3.5 text-primary" />{c.text}</span>
          })}
        </div>
      )}
      {stop.children?.map((c, i) => (
        <div key={i} className="rounded-lg bg-background ring-1 ring-primary/15" {...sub.hover(i)}>
          <button type="button" aria-expanded={sub.open.includes(i)} onClick={() => sub.toggle(i)} className="flex w-full items-center gap-2 px-3 py-2 text-left font-medium">
            <span className="text-xs tracking-wide text-primary uppercase">{c.label}</span>
            <span className="flex-1">{c.title}</span>
            <ChevronDown className={cn("size-4 transition-transform", sub.open.includes(i) && "rotate-180")} />
          </button>
          {sub.open.includes(i) && <Body stop={c} />}
        </div>
      ))}
    </div>
  )
}

export function Itinerary({ stops }: { stops: Stop[] }) {
  if (!stops.length) return <p className="text-muted-foreground">Itinerary coming soon.</p>
  return <Timeline stops={stops} />
}

function Timeline({ stops }: { stops: Stop[] }) {
  const rowsOpen = useHoverOpen([0])
  const [active, setActive] = useState<number | null>(0) // row highlighted on the map
  const rows = useRef<(HTMLLIElement | null)[]>([])
  // Map points: every place (or the stop's own place), numbered by the top-level row.
  const points = stops.flatMap((s, i) => (s.children?.length ? s.children : [s]).map((c) => ({ n: i + 1, lat: c.place.lat, lng: c.place.lng, name: c.place.name || c.title })))

  const pick = (n: number) => {
    rowsOpen.show(n - 1)
    setActive(n - 1)
    requestAnimationFrame(() => rows.current[n - 1]?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" }))
  }

  return (
    <div>
      <RouteStrip names={stops.map((s) => s.title)} />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="order-first h-[260px] overflow-hidden rounded-[14px] border lg:sticky lg:top-24 lg:order-last lg:h-[480px]">
          <ItineraryMap points={points} active={active === null ? null : active + 1} onPick={pick} />
        </div>
        <ol className="relative space-y-3">
          <span className="absolute top-2 bottom-2 left-4 w-0.5 bg-primary/60" aria-hidden />
          {stops.map((s, i) => (
            <li key={i} ref={(el) => { rows.current[i] = el }} className="relative pl-12" {...rowsOpen.hover(i, () => setActive(i))}>
              <span className="absolute top-3 left-0 z-10 flex size-8 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">{i + 1}</span>
              <div className="rounded-[14px] bg-primary/[0.04]">
                <button type="button" aria-expanded={rowsOpen.open.includes(i)} onClick={() => { rowsOpen.toggle(i); setActive(i) }} className="flex w-full items-center gap-3 p-4 text-left">
                  <span className="flex-1">
                    <span className="block text-xs font-medium tracking-wide text-primary uppercase">{s.label}</span>
                    <span className="font-semibold">{s.title}</span>
                  </span>
                  <ChevronDown className={cn("size-5 transition-transform", rowsOpen.open.includes(i) && "rotate-180")} />
                </button>
                {rowsOpen.open.includes(i) && <Body stop={s} />}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}
