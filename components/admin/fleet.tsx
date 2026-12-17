"use client"

import { useState } from "react"

import { ImagesField, ListField, NumberField, TextField, Toggle } from "@/components/admin/fields"
import { AdminList } from "@/components/admin/list"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { newId } from "@/lib/image"
import { CLASSES, rateKey, rupees, SERVICES } from "@/lib/quote"
import { fleet, transfers } from "@/lib/store"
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

/** Fixed transfer prices: one row per area, one column per vehicle class, for each service. */
function Rates() {
  const cfg = transfers.use()
  const price = (key: string, cls: string, v: string) => transfers.set({ ...cfg, rates: { ...cfg.rates, [key]: { ...cfg.rates[key], [cls]: Number(v) || 0 } } })
  return (
    <Card>
      <CardHeader><CardTitle>Transfer rates (₹, before GST)</CardTitle></CardHeader>
      <CardContent className="grid gap-6">
        {/* ponytail: rates are stored under the area name, so renaming an area clears its prices. Give areas ids if that bites. */}
        <ListField label="Drop-off areas" value={cfg.zones} onChange={(zones) => transfers.set({ ...cfg, zones })} placeholder="Patong" />
        {SERVICES.map((s) => (
          <div key={s.key} className="overflow-x-auto">
            <table className="w-full min-w-[34rem] text-sm">
              <caption className="mb-2 text-left font-semibold">{s.label}{s.key === "driver" && " (per day)"}</caption>
              <thead><tr className="text-left text-muted-foreground"><th className="pb-1 font-medium">Area</th>{CLASSES.map((c) => <th key={c.key} className="pb-1 pl-2 font-medium">{c.label}</th>)}</tr></thead>
              <tbody>
                {cfg.zones.map((z) => (
                  <tr key={z}>
                    <th scope="row" className="py-1 pr-2 text-left font-normal">{z}</th>
                    {CLASSES.map((c) => (
                      <td key={c.key} className="py-1 pl-2"><Input type="number" min={0} className="h-10" aria-label={`${s.label}, ${z}, ${c.label}`} value={cfg.rates[rateKey(s.key, z)]?.[c.key] || ""} onChange={(e) => price(rateKey(s.key, z), c.key, e.target.value)} /></td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
        <p className="text-sm text-muted-foreground">An empty price shows to customers as “On request”. Sedan carries 1 to 3 passengers, SUV 4 to 5, van 6 to 10. Premium is an upgrade for up to 5.</p>
      </CardContent>
    </Card>
  )
}

export function FleetAdmin() {
  const items = fleet.use()
  return (
    <div className="grid gap-8">
    <Rates />
    <AdminList
      items={items}
      onChange={(next) => fleet.set(next)}
      title={(v) => v.name}
      subtitle={(v) => `${v.type} · ${v.seats} seats · ${rupees(v.pricePerDay)}/day`}
      image={(v) => v.images[0]}
      blank={() => ({ id: newId(), name: "", type: "Sedan" as const, seats: 4, bags: 2, images: [], features: [], pricePerDay: 0, published: true })}
      editor={(item, save, cancel) => <Editor item={item} save={save} cancel={cancel} />}
    />
    </div>
  )
}
