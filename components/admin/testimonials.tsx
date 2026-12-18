"use client"

import { useState } from "react"

import { ImagesField, NumberField, TextField, Toggle } from "@/components/admin/fields"
import { AdminList } from "@/components/admin/list"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { newId } from "@/lib/image"
import { testimonials } from "@/lib/store"
import type { Testimonial } from "@/lib/types"

function Editor({ item, save, cancel }: { item: Testimonial; save: (t: Testimonial) => void; cancel: () => void }) {
  const [t, setT] = useState(item)
  const [tried, setTried] = useState(false)
  const set = (p: Partial<Testimonial>) => setT({ ...t, ...p })
  const errors = {
    name: t.name.trim() ? "" : "Required",
    quote: t.quote.trim() ? "" : "Required",
    rating: t.rating >= 1 && t.rating <= 5 ? "" : "Use 1 to 5",
  }
  const show = (k: keyof typeof errors) => (tried ? errors[k] : "")
  return (
    <Card>
      <CardContent className="grid gap-4">
        <TextField label="Name" value={t.name} onChange={(name) => set({ name })} error={show("name")} />
        <TextField label="City" value={t.city} onChange={(city) => set({ city })} />
        <TextField label="Tour or package" value={t.product} onChange={(product) => set({ product })} />
        <TextField label="Quote" textarea value={t.quote} onChange={(quote) => set({ quote })} error={show("quote")} />
        <NumberField label="Rating (1 to 5)" min={1} value={t.rating} onChange={(v) => set({ rating: v ?? 0 })} error={show("rating")} />
        <ImagesField label="Photo (optional)" max={1} value={t.photo ? [t.photo] : []} onChange={(v) => set({ photo: v[0] })} />
        <Toggle label="Published" checked={t.published} onChange={(published) => set({ published })} />
        <div className="flex gap-2">
          <Button onClick={() => (Object.values(errors).some(Boolean) ? setTried(true) : save({ ...t, name: t.name.trim(), quote: t.quote.trim() }))}>Save</Button>
          <Button variant="outline" onClick={cancel}>Cancel</Button>
        </div>
      </CardContent>
    </Card>
  )
}

export function TestimonialsAdmin() {
  const items = testimonials.use()
  return (
    <AdminList
      items={items}
      onChange={(next) => testimonials.set(next)}
      title={(t) => t.name}
      subtitle={(t) => `${t.city} · ${"★".repeat(t.rating)} · ${t.product}`}
      image={(t) => t.photo}
      blank={() => ({ id: newId(), name: "", city: "", product: "", quote: "", rating: 5, published: false })}
      editor={(item, save, cancel) => <Editor item={item} save={save} cancel={cancel} />}
    />
  )
}
