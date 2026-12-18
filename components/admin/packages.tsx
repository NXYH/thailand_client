"use client"

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react"
import { useState } from "react"

import { ImagesField, ListField, NumberField, TextField, Toggle } from "@/components/admin/fields"
import { AdminList } from "@/components/admin/list"
import { PlacesField } from "@/components/admin/place-field"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { newId } from "@/lib/image"
import { packages } from "@/lib/store"
import { AGES, type Addon, type Day, type Hotel, type Package, type Tier } from "@/lib/types"

type Stars = 3 | 4 | 5
const STARS: Stars[] = [3, 4, 5]
const emptyTier = (stars: Stars): Tier => ({ stars, prices: { adult: { price: 0, discountPrice: null }, child: { price: 0, discountPrice: null }, toddler: { price: 0, discountPrice: null }, infant: { price: 0, discountPrice: null } } })

function Select({ id, label, value, options, onChange }: { id: string; label: string; value: string; options: string[]; onChange: (v: string) => void }) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <select id={id} className="h-10 rounded-md border bg-background px-3 text-sm" value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => <option key={o}>{o}</option>)}
      </select>
    </div>
  )
}

// Up/down/remove row shared by days, hotels and add-ons.
function Row<T extends object>({ list, i, onChange, title, children }: { list: T[]; i: number; onChange: (l: T[]) => void; title: string; children: React.ReactNode }) {
  const move = (d: number) => {
    const next = [...list]
    ;[next[i], next[i + d]] = [next[i + d]!, next[i]!]
    onChange(next)
  }
  return (
    <div className="grid gap-4 rounded-xl border bg-card p-4">
      <div className="flex items-center justify-between gap-2">
        <h4 className="font-semibold">{title}</h4>
        <div className="flex gap-1">
          <Button type="button" variant="ghost" size="icon-sm" aria-label="Move up" disabled={i === 0} onClick={() => move(-1)}><ArrowUp /></Button>
          <Button type="button" variant="ghost" size="icon-sm" aria-label="Move down" disabled={i === list.length - 1} onClick={() => move(1)}><ArrowDown /></Button>
          <Button type="button" variant="ghost" size="icon-sm" aria-label="Remove" onClick={() => onChange(list.filter((_, j) => j !== i))}><Trash2 /></Button>
        </div>
      </div>
      {children}
    </div>
  )
}

const replace = <T,>(list: T[], i: number, p: Partial<T>) => list.map((x, j) => (j === i ? { ...x, ...p } : x))
// Stable React keys for days (they have no id): index keys would mix up place editors on reorder.
// A new Day object inherits its predecessor's key via `next`.
const dayKeys = new WeakMap<Day, string>()
const dayKey = (d: Day) => dayKeys.get(d) ?? (dayKeys.set(d, newId()), dayKeys.get(d)!)
const next = (old: Day, d: Day) => (dayKeys.set(d, dayKey(old)), d)
const renumber = (days: Day[]) => days.map((d, i) => next(d, { ...d, n: i + 1 }))

function Editor({ item, save, cancel }: { item: Package; save: (p: Package) => void; cancel: () => void }) {
  const [p, setP] = useState(item)
  const [tried, setTried] = useState(false)
  const set = (x: Partial<Package>) => setP({ ...p, ...x })

  const errors: string[] = []
  if (!p.title.trim()) errors.push("Give the package a title (Basics tab).")
  if (p.days.length > 0 && !(p.nights >= 0 && p.nights <= p.days.length)) errors.push(`Nights should be between 0 and ${p.days.length}, the number of days (Basics tab).`)
  if (p.tiers.length === 0) errors.push("Add at least one hotel tier (Pricing tab).")
  else if (!p.tiers.every((t) => t.prices.adult.price > 0)) errors.push("Every tier needs an adult price above 0 (Pricing tab).")
  const badSale = p.tiers.some((t) => AGES.some(({ key }) => { const a = t.prices[key]; return a.discountPrice !== null && !(a.discountPrice > 0 && a.discountPrice < a.price) }))
  if (badSale) errors.push("A sale price must be above 0 and below its normal price (Pricing tab).")

  for (const h of p.hotels) if (!p.tiers.some((t) => t.stars === h.stars)) errors.push(`Hotel ${h.name || "(unnamed)"} is ${h.stars}★ but there's no ${h.stars}★ tier (Hotels and Pricing tabs).`)

  const fix = (i: number, x: Partial<Day>) => set({ days: p.days.map((d, j) => (j === i ? next(d, { ...d, ...x }) : d)) })
  const freeStars = STARS.filter((s) => !p.tiers.some((t) => t.stars === s))

  return (
    <Card>
      <CardContent className="grid gap-4">
        <Tabs defaultValue="basics">
          <div className="overflow-x-auto">
            <TabsList>
              {[["basics", "Basics"], ["days", "Days and places"], ["hotels", "Hotels"], ["addons", "Add-ons"], ["pricing", "Pricing"], ["policy", "Policy"]].map(([v, l]) => (
                <TabsTrigger key={v} value={v}>{l}</TabsTrigger>
              ))}
            </TabsList>
          </div>

          <TabsContent value="basics" className="grid gap-4 pt-4">
            <TextField label="Title" value={p.title} onChange={(title) => set({ title })} error={tried && !p.title.trim() ? "Required" : ""} />
            <NumberField label="Nights" min={0} value={p.nights} onChange={(n) => set({ nights: n ?? 0 })} />
            <ListField label="Themes" value={p.themes} onChange={(themes) => set({ themes })} placeholder="Beach" />
            <TextField label="Description" textarea value={p.description} onChange={(description) => set({ description })} />
            <ImagesField label="Photos" value={p.images} onChange={(images) => set({ images })} />
            <TextField label="Badge (optional)" value={p.badge ?? ""} onChange={(badge) => set({ badge: badge || undefined })} hint="e.g. Honeymoon favourite" />
            <div className="grid gap-4 sm:grid-cols-2">
              <ListField label="What to bring" value={p.bring ?? []} onChange={(bring) => set({ bring })} placeholder="Swimwear and a towel" />
              <ListField label="Health advisories" value={p.advisories ?? []} onChange={(advisories) => set({ advisories })} placeholder="Not suitable for guests with heart conditions" />
            </div>
            <TextField label="Booked count (optional)" value={p.booked ?? ""} onChange={(booked) => set({ booked: booked || undefined })} hint="Shown as “Booked 500+ times”. Type the figure, e.g. 500+. Leave empty to hide." />
            <Toggle label="Flight included" checked={p.flightIncluded} onChange={(flightIncluded) => set({ flightIncluded })} />
            <Toggle label="Published" checked={p.published} onChange={(published) => set({ published })} />
          </TabsContent>

          <TabsContent value="days" className="grid gap-4 pt-4">
            {p.days.length === 0 && <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">No days yet.</p>}
            {p.days.map((d, i) => (
              <Row key={dayKey(d)} list={p.days} i={i} title={`Day ${d.n}${d.title ? `: ${d.title}` : ""}`} onChange={(days) => set({ days: renumber(days) })}>
                <TextField label="Day title" value={d.title} onChange={(title) => fix(i, { title })} />
                <TextField label="Summary" textarea value={d.summary} onChange={(summary) => fix(i, { summary })} />
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextField label="Meals (optional)" value={d.meals ?? ""} onChange={(meals) => fix(i, { meals: meals || undefined })} hint="e.g. Breakfast, dinner" />
                  <TextField label="Overnight (optional)" value={d.overnight ?? ""} onChange={(overnight) => fix(i, { overnight: overnight || undefined })} />
                </div>
                <PlacesField value={d.places} onChange={(places) => fix(i, { places })} />
              </Row>
            ))}
            <Button type="button" variant="outline" onClick={() => set({ days: [...p.days, { n: p.days.length + 1, title: "", summary: "", places: [] }] })}><Plus /> Add a day</Button>
          </TabsContent>

          <TabsContent value="hotels" className="grid gap-4 pt-4">
            {p.hotels.length === 0 && <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">No hotels yet.</p>}
            {p.hotels.map((h, i) => {
              const sh = (x: Partial<Hotel>) => set({ hotels: replace(p.hotels, i, x) })
              return (
                <Row key={h.id} list={p.hotels} i={i} title={h.name || "New hotel"} onChange={(hotels) => set({ hotels })}>
                  <TextField label="Hotel name" value={h.name} onChange={(name) => sh({ name })} />
                  <div className="grid gap-4 sm:grid-cols-3">
                    <Select id={`stars-${h.id}`} label="Stars" value={String(h.stars)} options={[...new Set([...p.tiers.map((t) => t.stars), h.stars])].sort().map(String)} onChange={(v) => sh({ stars: Number(v) as Stars })} />
                    <TextField label="City" value={h.city} onChange={(city) => sh({ city })} />
                    <NumberField label="Nights" min={1} value={h.nights} onChange={(n) => sh({ nights: n ?? 1 })} />
                  </div>
                  <ListField label="Amenities" value={h.amenities} onChange={(amenities) => sh({ amenities })} />
                  <ImagesField label="Photos" value={[h.image, ...(h.images ?? [])].filter(Boolean)} onChange={(v) => sh({ image: v[0] ?? "", images: v.slice(1) })} />
                </Row>
              )
            })}
            <Button type="button" variant="outline" onClick={() => set({ hotels: [...p.hotels, { id: newId(), name: "", stars: p.tiers[0]?.stars ?? 4, city: "", nights: 1, amenities: [], image: "" }] })}><Plus /> Add a hotel</Button>
          </TabsContent>

          <TabsContent value="addons" className="grid gap-4 pt-4">
            {p.addons.length === 0 && <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">No add-ons yet.</p>}
            {p.addons.map((a, i) => {
              const sa = (x: Partial<Addon>) => set({ addons: replace(p.addons, i, x) })
              return (
                <Row key={a.id} list={p.addons} i={i} title={a.name || "New add-on"} onChange={(addons) => set({ addons })}>
                  <TextField label="Name" value={a.name} onChange={(name) => sa({ name })} />
                  <Select id={`type-${a.id}`} label="Type" value={a.type} options={["Activity", "Hotel", "Service"]} onChange={(v) => sa({ type: v as Addon["type"] })} />
                  <TextField label="Description" textarea value={a.description} onChange={(description) => sa({ description })} />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <NumberField label="Adult price (₹)" min={0} value={a.adult} onChange={(n) => sa({ adult: n ?? 0 })} />
                    <NumberField label="Child price (₹)" min={0} value={a.child} onChange={(n) => sa({ child: n ?? 0 })} />
                  </div>
                  <Toggle label="Charge per person (off = one flat price for the group)" checked={a.perPerson} onChange={(perPerson) => sa({ perPerson })} />
                  <ImagesField label="Photo" max={1} value={a.image ? [a.image] : []} onChange={(v) => sa({ image: v[0] ?? "" })} />
                </Row>
              )
            })}
            <Button type="button" variant="outline" onClick={() => set({ addons: [...p.addons, { id: newId(), type: "Activity", name: "", description: "", image: "", adult: 0, child: 0, perPerson: true }] })}><Plus /> Add an add-on</Button>
          </TabsContent>

          <TabsContent value="pricing" className="grid gap-4 pt-4">
            <p className="text-sm text-muted-foreground">One tier per hotel star rating. Leave a sale price empty for no discount.</p>
            {p.tiers.length === 0 && <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">No tiers yet. Add at least one.</p>}
            {p.tiers.map((t, ti) => (
              <div key={t.stars} className="grid gap-3 rounded-xl border bg-card p-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold">{t.stars}★ hotels</h4>
                  <Button type="button" variant="ghost" size="icon-sm" aria-label={`Remove ${t.stars} star tier`} onClick={() => set({ tiers: p.tiers.filter((_, j) => j !== ti) })}><Trash2 /></Button>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {AGES.map(({ key, label }) => {
                    const a = t.prices[key]
                    const sp = (x: Partial<typeof a>) => set({ tiers: replace(p.tiers, ti, { prices: { ...t.prices, [key]: { ...a, ...x } } }) })
                    return (
                      <div key={key} className="grid grid-cols-2 gap-2 rounded-lg bg-muted/40 p-3">
                        <p className="col-span-2 text-sm font-medium">{label}</p>
                        <NumberField label="Price (₹)" min={0} value={a.price} onChange={(n) => sp({ price: n ?? 0 })} />
                        <NumberField label="Sale price (₹)" min={0} value={a.discountPrice} onChange={(discountPrice) => sp({ discountPrice })} />
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
            {freeStars.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {freeStars.map((s) => (
                  <Button key={s} type="button" variant="outline" onClick={() => set({ tiers: [...p.tiers, emptyTier(s)].sort((a, b) => a.stars - b.stars) })}><Plus /> Add {s}★ tier</Button>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="policy" className="grid gap-4 pt-4">
            <TextField label="Payment policy" textarea value={p.paymentPolicy} onChange={(paymentPolicy) => set({ paymentPolicy })} />
            <div className="grid gap-4 sm:grid-cols-2">
              <ListField label="Inclusions" value={p.inclusions} onChange={(inclusions) => set({ inclusions })} />
              <ListField label="Exclusions" value={p.exclusions} onChange={(exclusions) => set({ exclusions })} />
            </div>
          </TabsContent>
        </Tabs>

        {tried && errors.length > 0 && (
          <ul className="grid gap-1 rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive" role="alert">
            {errors.map((e) => <li key={e}>{e}</li>)}
          </ul>
        )}
        <div className="flex gap-2">
          <Button onClick={() => (errors.length ? setTried(true) : save({ ...p, title: p.title.trim() }))}>Save</Button>
          <Button variant="outline" onClick={cancel}>Cancel</Button>
        </div>
      </CardContent>
    </Card>
  )
}

export function PackagesAdmin() {
  const items = packages.use()
  return (
    <AdminList
      items={items}
      onChange={(next) => packages.set(next)}
      title={(p) => p.title}
      subtitle={(p) => `${p.days.length} days · ${p.tiers.length} ${p.tiers.length === 1 ? "tier" : "tiers"}`}
      image={(p) => p.images[0]}
      blank={() => ({ id: newId(), title: "", days: [], nights: 0, themes: [], description: "", images: [], flightIncluded: false, tiers: [], inclusions: [], exclusions: [], hotels: [], addons: [], paymentPolicy: "", published: false })}
      editor={(item, save, cancel) => <Editor item={item} save={save} cancel={cancel} />}
    />
  )
}
