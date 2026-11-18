"use client"

import { ArrowDown, ArrowUp, ChevronDown, ChevronRight, MapPin, Plus, Search, Trash2 } from "lucide-react"
import { useEffect, useId, useState } from "react"

import { ImagesField, ListField, TextField } from "@/components/admin/fields"
import { ItineraryMap } from "@/components/itinerary-map"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { parseCoords, searchPlaces, type Found } from "@/lib/geo"
import { newId } from "@/lib/image"
import type { Place } from "@/lib/types"

const blankPlace = (): Place => ({ id: newId(), name: "", lat: 0, lng: 0, description: "", activities: [], images: [] })
const located = (p: Place) => !(p.lat === 0 && p.lng === 0)

function Lookup({ onPick }: { onPick: (name: string, lat: number, lng: number) => void }) {
  const uid = useId()
  const [q, setQ] = useState("")
  const [hits, setHits] = useState<{ q: string; r: Found[] } | null>(null)
  const [busy, setBusy] = useState(false)
  const [paste, setPaste] = useState("")
  const [bad, setBad] = useState(false)

  // Debounced 600ms; `stale` drops results from a superseded query.
  useEffect(() => {
    if (q.trim().length < 3) return
    let stale = false
    const t = setTimeout(async () => {
      setBusy(true)
      const r = await searchPlaces(q)
      if (!stale) { setHits({ q, r }); setBusy(false) }
    }, 600)
    return () => { stale = true; clearTimeout(t) }
  }, [q])

  const active = q.trim().length >= 3
  const shownHits = active && hits?.q === q ? hits.r : null
  const applyPaste = () => {
    const c = parseCoords(paste)
    if (!c) return setBad(true)
    setBad(false)
    onPick("", c.lat, c.lng)
    setPaste("")
  }
  return (
    <div className="grid gap-3 rounded-lg bg-muted/50 p-3">
      <div className="grid gap-1.5">
        <label htmlFor={`${uid}-s`} className="flex items-center gap-1.5 text-sm font-medium"><Search className="size-4" /> Search for the place</label>
        <Input id={`${uid}-s`} value={q} placeholder="e.g. Wat Arun, Bangkok" onChange={(e) => setQ(e.target.value)} />
        {busy && active && <p className="text-xs text-muted-foreground">Searching…</p>}
        {!(busy && active) && shownHits && shownHits.length === 0 && <p className="text-xs text-muted-foreground">No match, or search is unavailable. Paste coordinates below instead.</p>}
        {shownHits && shownHits.length > 0 && (
          <ul className="grid gap-1">
            {shownHits.map((h, i) => (
              <li key={i}>
                <button type="button" className="w-full rounded-md border bg-card px-3 py-2 text-left text-sm hover:bg-accent" onClick={() => { onPick(h.name.split(",")[0]!, h.lat, h.lng); setQ(""); setHits(null) }}>
                  {h.name}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="grid gap-1.5">
        <label className="text-sm font-medium" htmlFor={`${uid}-p`}>Or paste coordinates</label>
        <div className="flex gap-2">
          <Input id={`${uid}-p`} value={paste} placeholder="13.7563, 100.5018" aria-invalid={bad} onChange={(e) => setPaste(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), applyPaste())} />
          <Button type="button" variant="outline" onClick={applyPaste}>Use</Button>
        </div>
        {bad && <p className="text-xs text-destructive" role="alert">Enter latitude, longitude, like 13.7563, 100.5018</p>}
        <p className="text-xs text-muted-foreground">Tip: right-click a spot in Google Maps and click the numbers to copy them.</p>
      </div>
    </div>
  )
}

function PlaceEditor({ p, onChange }: { p: Place; onChange: (p: Place) => void }) {
  const set = (x: Partial<Place>) => onChange({ ...p, ...x })
  return (
    <div className="grid gap-4 border-t p-3">
      <Lookup onPick={(name, lat, lng) => set({ lat, lng, ...(name && !p.name.trim() ? { name } : {}) })} />
      <TextField label="Place name" value={p.name} onChange={(name) => set({ name })} />
      <TextField label="Duration (optional)" value={p.duration ?? ""} onChange={(duration) => set({ duration: duration || undefined })} hint="e.g. 45 minutes" />
      <TextField label="Description" textarea value={p.description} onChange={(description) => set({ description })} />
      <ListField label="Activities" value={p.activities} onChange={(activities) => set({ activities })} />
      <ImagesField label="Photos" max={4} value={p.images} onChange={(images) => set({ images })} />
      <p className="text-sm text-muted-foreground">{located(p) ? `Pinned at ${p.lat.toFixed(4)}, ${p.lng.toFixed(4)}` : "No location yet, so this place won't show on the map."}</p>
      {located(p) && (
        <div className="h-48 overflow-hidden rounded-lg border">
          <ItineraryMap points={[{ n: 1, lat: p.lat, lng: p.lng, name: p.name }]} active={null} onPick={() => {}} />
        </div>
      )}
    </div>
  )
}

export function PlacesField({ value, onChange }: { value: Place[]; onChange: (v: Place[]) => void }) {
  const [open, setOpen] = useState<string | null>(null)
  const move = (i: number, d: number) => {
    const next = [...value]
    ;[next[i], next[i + d]] = [next[i + d]!, next[i]!]
    onChange(next)
  }
  const add = () => {
    const p = blankPlace()
    onChange([...value, p])
    setOpen(p.id)
  }
  return (
    <div className="grid gap-2">
      {value.length === 0 && <p className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">No places yet.</p>}
      {value.map((p, i) => (
        <div key={p.id} className="rounded-lg border bg-card">
          <div className="flex items-center gap-1 p-2">
            <button type="button" className="flex min-w-0 flex-1 items-center gap-2 text-left" aria-expanded={open === p.id} onClick={() => setOpen(open === p.id ? null : p.id)}>
              {open === p.id ? <ChevronDown className="size-4 shrink-0" /> : <ChevronRight className="size-4 shrink-0" />}
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">{i + 1}</span>
              <span className="truncate font-medium">{p.name || "Untitled place"}</span>
              {located(p) && <MapPin className="size-3.5 shrink-0 text-primary" aria-label="Has a map pin" />}
            </button>
            <Button type="button" variant="ghost" size="icon-xs" aria-label="Move place up" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp /></Button>
            <Button type="button" variant="ghost" size="icon-xs" aria-label="Move place down" disabled={i === value.length - 1} onClick={() => move(i, 1)}><ArrowDown /></Button>
            <Button type="button" variant="ghost" size="icon-xs" aria-label="Remove place" onClick={() => onChange(value.filter((x) => x.id !== p.id))}><Trash2 /></Button>
          </div>
          {open === p.id && <PlaceEditor p={p} onChange={(np) => onChange(value.map((x) => (x.id === p.id ? np : x)))} />}
        </div>
      ))}
      <Button type="button" variant="outline" onClick={add}><Plus /> Add a place</Button>
    </div>
  )
}
