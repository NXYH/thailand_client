"use client"

import { useState } from "react"

import { ImagesField, ListField, NumberField, TextField, Toggle } from "@/components/admin/fields"
import { AdminList } from "@/components/admin/list"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { newId } from "@/lib/image"
import { rupees } from "@/lib/quote"
import { fleet } from "@/lib/store"
import type { Vehicle } from "@/lib/types"

const TYPES: Vehicle["type"][] = ["Sedan", "SUV", "Van", "Minibus", "Coach"]

function Editor({ item, save, cancel }: { item: Vehicle; save: (v: Vehicle) => void; cancel: () => void }) {
  const [v, setV] = useState(item)
  const [tried, setTried] = useState(false)
  const set = (p: Partial<Vehicle>) => setV({ ...v, ...p })
  const errors = {
    name: v.name.trim() ? "" : "Give the vehicle a name",
    seats: Number.isInteger(v.seats) && v.seats >= 1 ? "" : "At least 1 seat",
    pricePerDay: v.pricePerDay > 0 ? "" : "Enter a price above 0",
  }
  const show = (k: keyof typeof errors) => (tried ? errors[k] : "")
  return (
    <Card>
      <CardContent className="grid gap-4">
        <TextField label="Name" value={v.name} onChange={(name) => set({ name })} error={show("name")} />
        <div className="grid gap-1.5">
          <Label htmlFor="vehicle-type">Type</Label>
          <select id="vehicle-type" className="h-10 rounded-md border bg-background px-3 text-sm" value={v.type} onChange={(e) => set({ type: e.target.value as Vehicle["type"] })}>
            {TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <NumberField label="Seats" min={1} value={v.seats} onChange={(n) => set({ seats: n ?? 0 })} error={show("seats")} />
          <NumberField label="Bags" min={0} value={v.bags} onChange={(n) => set({ bags: n ?? 0 })} />
          <NumberField label="Price per day (₹)" min={0} value={v.pricePerDay} onChange={(n) => set({ pricePerDay: n ?? 0 })} error={show("pricePerDay")} />
        </div>
        <ImagesField label="Photos" value={v.images} onChange={(images) => set({ images })} />
        <ListField label="Features" value={v.features} onChange={(features) => set({ features })} placeholder="Air conditioning" />
        <Toggle label="Published" checked={v.published} onChange={(published) => set({ published })} />
        <div className="flex gap-2">
          <Button onClick={() => (Object.values(errors).some(Boolean) ? setTried(true) : save({ ...v, name: v.name.trim() }))}>Save</Button>
          <Button variant="outline" onClick={cancel}>Cancel</Button>
        </div>
      </CardContent>
    </Card>
  )
}

export function FleetAdmin() {
  const items = fleet.use()
  return (
    <AdminList
      items={items}
      onChange={(next) => fleet.set(next)}
      title={(v) => v.name}
      subtitle={(v) => `${v.type} · ${v.seats} seats · ${rupees(v.pricePerDay)}/day`}
      image={(v) => v.images[0]}
      blank={() => ({ id: newId(), name: "", type: "Sedan" as const, seats: 4, bags: 2, images: [], features: [], pricePerDay: 0, published: true })}
      editor={(item, save, cancel) => <Editor item={item} save={save} cancel={cancel} />}
    />
  )
}
