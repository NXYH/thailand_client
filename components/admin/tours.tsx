"use client"

import { useState } from "react"

import { ImagesField, ListField, NumberField, TextField, Toggle } from "@/components/admin/fields"
import { AdminList } from "@/components/admin/list"
import { PlacesField } from "@/components/admin/place-field"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { newId } from "@/lib/image"
import { rupees } from "@/lib/quote"
import { tours } from "@/lib/store"
import type { DayTour } from "@/lib/types"

function Editor({ item, save, cancel }: { item: DayTour; save: (t: DayTour) => void; cancel: () => void }) {
  const [t, setT] = useState(item)
  const [tried, setTried] = useState(false)
  const set = (p: Partial<DayTour>) => setT({ ...t, ...p })
  const errors = {
    title: t.title.trim() ? "" : "Give the tour a title",
    price: t.price > 0 ? "" : "Enter a price above 0",
    discountPrice: t.discountPrice === null || (t.discountPrice > 0 && t.discountPrice < t.price) ? "" : "Sale price must be above 0 and below the price",
    location: t.location.trim() ? "" : "Enter the place, e.g. Phuket. Customers filter tours by it.",
    childPrice: t.childPrice === null || (t.childPrice >= 0 && t.childPrice <= (t.discountPrice ?? t.price)) ? "" : "Child price can't be above what an adult pays",
  }
  const show = (k: keyof typeof errors) => (tried ? errors[k] : "")
  return (
    <Card>
      <CardContent className="grid gap-4">
        <TextField label="Title" value={t.title} onChange={(title) => set({ title })} error={show("title")} />
        <div className="grid gap-4 sm:grid-cols-3">
          <TextField label="Location" value={t.location} onChange={(location) => set({ location })} error={show("location")} />
          <TextField label="Duration" value={t.duration} onChange={(duration) => set({ duration })} hint="e.g. Full day (approx. 8 hrs)" />
          <TextField label="Timing" value={t.timing} onChange={(timing) => set({ timing })} hint="e.g. 8:00 AM pickup" />
        </div>
        <TextField label="Description" textarea value={t.description} onChange={(description) => set({ description })} />
        <ImagesField label="Photos" value={t.images} onChange={(images) => set({ images })} />
        <div className="grid gap-4 sm:grid-cols-3">
          <NumberField label="Adult price (₹)" min={0} value={t.price} onChange={(v) => set({ price: v ?? 0 })} error={show("price")} />
          <NumberField label="Sale price (₹, optional)" min={0} value={t.discountPrice} onChange={(discountPrice) => set({ discountPrice })} error={show("discountPrice")} />
          <NumberField label="Child price (₹, optional)" min={0} value={t.childPrice} onChange={(childPrice) => set({ childPrice })} error={show("childPrice")} />
        </div>
        <TextField label="Badge (optional)" value={t.badge ?? ""} onChange={(badge) => set({ badge: badge || undefined })} hint="e.g. Best seller" />
        <div className="grid gap-4 sm:grid-cols-2">
          <ListField label="Inclusions" value={t.inclusions} onChange={(inclusions) => set({ inclusions })} />
          <ListField label="Exclusions" value={t.exclusions} onChange={(exclusions) => set({ exclusions })} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <ListField label="What to bring" value={t.bring ?? []} onChange={(bring) => set({ bring })} placeholder="Swimwear and a towel" />
          <ListField label="Health advisories" value={t.advisories ?? []} onChange={(advisories) => set({ advisories })} placeholder="Not suitable for guests with heart conditions" />
        </div>
        <TextField label="Booked count (optional)" value={t.booked ?? ""} onChange={(booked) => set({ booked: booked || undefined })} hint="Shown as “Booked 500+ times”. Type the figure, e.g. 500+. Leave empty to hide." />
        <Toggle label="This is a show (appears under “Add a show”)" checked={t.kind === "show"} onChange={(on) => set({ kind: on ? "show" : undefined })} />
        <div className="grid gap-2">
          <h3 className="font-semibold">Stops</h3>
          <PlacesField value={t.stops} onChange={(stops) => set({ stops })} />
        </div>
        <Toggle label="Published" checked={t.published} onChange={(published) => set({ published })} />
        <div className="flex gap-2">
          <Button onClick={() => (Object.values(errors).some(Boolean) ? setTried(true) : save({ ...t, title: t.title.trim(), location: t.location.trim() }))}>Save</Button>
          <Button variant="outline" onClick={cancel}>Cancel</Button>
        </div>
        {tried && Object.values(errors).some(Boolean) && <p className="text-sm text-destructive" role="alert">Fix the highlighted fields to save.</p>}
      </CardContent>
    </Card>
  )
}

export function ToursAdmin() {
  const items = tours.use()
  return (
    <AdminList
      items={items}
      onChange={(next) => tours.set(next)}
      title={(t) => t.title}
      subtitle={(t) => `${t.location} · ${rupees(t.discountPrice ?? t.price)}${t.discountPrice !== null ? ` (was ${rupees(t.price)})` : ""}`}
      image={(t) => t.images[0]}
      blank={() => ({ id: newId(), title: "", location: "", duration: "", timing: "", description: "", images: [], price: 0, discountPrice: null, childPrice: null, inclusions: [], exclusions: [], stops: [], published: false })}
      editor={(item, save, cancel) => <Editor item={item} save={save} cancel={cancel} />}
    />
  )
}
