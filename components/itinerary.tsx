"use client"

import { BedDouble, ChevronDown, Clock, MapPin, Utensils } from "lucide-react"
import { useEffect, useRef, useState } from "react"

import { Gallery } from "@/components/gallery"
import { ItineraryMap } from "@/components/itinerary-map"
import { Reveal } from "@/components/reveal"
import { mapsUrl } from "@/lib/geo"
import type { Place } from "@/lib/types"
import { cn } from "@/lib/utils"

export type Stop = { label: string; title: string; place: Place; chips?: { icon: "clock" | "meal" | "bed"; text: string }[]; summary?: string; children?: Stop[] }

const ICONS = { clock: Clock, meal: Utensils, bed: BedDouble }

/** Height-animated open/close. Closed content stays mounted but inert. */
function Collapse({ open, children }: { open: boolean; children: React.ReactNode }) {
  return (
    <div inert={!open} className={cn("grid transition-[grid-template-rows,opacity] duration-500 ease-out-expo motion-reduce:transition-none", open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
      <div className="overflow-hidden">{children}</div>
    </div>
  )
}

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

// Stops sit alternately high and low along one curved line. The line draws and the stops appear one by one when the
// strip scrolls into view. It never scrolls sideways: when the stops do not fit one row, the line bends round and
// carries on along the next row in the other direction, in rows of equal length.
const MIN = 108, MAX = 150, H = 92, ROW = H + 52
const sy = (i: number) => (i % 2 ? 62 : 22)

function RouteStrip({ names }: { names: string[] }) {
  const n = names.length
  const box = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0) // 0 until measured; the first paint assumes a phone
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setWidth(Math.floor(e!.contentRect.width)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  if (n < 2) return null

  const fit = Math.max(2, Math.floor((width || 324) / MIN))
  const rows = Math.ceil(n / fit)
  const per = Math.ceil(n / rows)
  const W = Math.min(MAX, (width || 324) / per)
  // Odd rows run right to left, so each row starts under the stop the last one ended on.
  const at = (i: number) => {
    const row = Math.floor(i / per), col = i % per
    return { x: W * (row % 2 ? per - 1 - col : col) + W / 2, y: row * ROW + sy(i), row }
  }
  const d = names.map((_, i) => {
    const p = at(i)
    if (i === 0) return `M ${p.x} ${p.y}`
    const q = at(i - 1)
    if (q.row !== p.row) {
      // the bend: out towards the edge and back in, one row down
      const out = (q.row % 2 ? -1 : 1) * W * 0.55
      return `C ${q.x + out} ${q.y}, ${p.x + out} ${p.y}, ${p.x} ${p.y}`
    }
    const mid = (q.x + p.x) / 2
    return `C ${mid} ${q.y}, ${mid} ${p.y}, ${p.x} ${p.y}`
  }).join(" ")
  const tall = rows * ROW - 8

  return (
    <Reveal className="route mb-8">
      {/* The drawing is taken out of the flow, so its own width can never hold the measured box open. */}
      <div ref={box} className="relative" style={{ height: tall }}>
        <div aria-hidden className="absolute top-0 left-1/2 -translate-x-1/2" style={{ width: per * W, height: tall, ["--n" as string]: n }}>
          <svg width={per * W} height={tall} className="absolute top-0 left-0 overflow-visible">
            <path d={d} pathLength={1} fill="none" stroke="var(--primary)" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="1" className="route-line" />
          </svg>
          {names.map((name, i) => {
            const p = at(i)
            return (
              <div key={i} className="route-stop absolute flex flex-col items-center gap-1.5 text-center" style={{ left: p.x - W / 2, top: p.y - 14, width: W, ["--i" as string]: i }}>
                <span className="grid size-7 place-items-center rounded-full bg-primary text-xs font-semibold text-primary-foreground ring-4 ring-background">{i + 1}</span>
                <span className="line-clamp-2 px-1.5 text-xs leading-tight">{name}</span>
              </div>
            )
          })}
        </div>
      </div>
    </Reveal>
  )
}

function Body({ stop }: { stop: Stop }) {
  const sub = useHoverOpen([])
  const { place } = stop
  const text = stop.summary ?? place.description
  return (
    <div className="space-y-3 px-4 pb-4 text-[0.9375rem]">
      {text && <p className="text-muted-foreground">{text}</p>}
      {place.activities.length > 0 && (
        <ul className="space-y-1.5">
          {place.activities.map((a, i) => (
            <li key={i} className="flex gap-2"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />{a}</li>
          ))}
        </ul>
      )}
      <Gallery images={place.images} alt={place.name || stop.title} />
      {!stop.children?.length && mapsUrl(place) && (
        <a href={mapsUrl(place)!} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 font-medium text-primary underline-offset-4 hover:underline"><MapPin className="size-4" />Open in Google Maps</a>
      )}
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
          <button type="button" aria-expanded={sub.open.includes(i)} onClick={() => sub.toggle(i)} className="flex min-h-11 w-full items-center gap-2 px-3 py-2 text-left font-medium">
            <span className="text-xs tracking-wide text-primary uppercase">{c.label}</span>
            <span className="flex-1">{c.title}</span>
            <ChevronDown className={cn("size-4 transition-transform", sub.open.includes(i) && "rotate-180")} />
          </button>
          <Collapse open={sub.open.includes(i)}><Body stop={c} /></Collapse>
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
        <div className="order-last h-[280px] overflow-hidden rounded-3xl ring-1 ring-ink/10 lg:sticky lg:top-24 lg:h-[480px]">
          <ItineraryMap points={points} active={active === null ? null : active + 1} onPick={pick} />
        </div>
        <ol className="relative space-y-3">
          <span className="absolute top-2 bottom-2 left-4 w-0.5 bg-primary/25" aria-hidden />
          {stops.map((s, i) => (
            <li key={i} ref={(el) => { rows.current[i] = el }} className="relative pl-12" {...rowsOpen.hover(i, () => setActive(i))}>
              <span className={cn("absolute top-3.5 left-0 z-10 flex size-8 items-center justify-center rounded-full text-sm font-semibold transition-colors duration-300", active === i ? "bg-sun text-ink" : "bg-primary text-primary-foreground")}>{i + 1}</span>
              <div className={cn("rounded-2xl transition-colors duration-300", rowsOpen.open.includes(i) ? "bg-sand" : "bg-secondary/60 hover:bg-secondary")}>
                <button type="button" aria-expanded={rowsOpen.open.includes(i)} onClick={() => { rowsOpen.toggle(i); setActive(i) }} className="flex w-full items-center gap-3 p-4 text-left">
                  <span className="flex-1">
                    <span className="block text-xs font-semibold tracking-[0.14em] text-primary uppercase">{s.label}</span>
                    <span className="text-[1.0625rem] font-semibold">{s.title}</span>
                  </span>
                  <ChevronDown className={cn("size-5 transition-transform duration-300", rowsOpen.open.includes(i) && "rotate-180")} />
                </button>
                <Collapse open={rowsOpen.open.includes(i)}><Body stop={s} /></Collapse>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}
