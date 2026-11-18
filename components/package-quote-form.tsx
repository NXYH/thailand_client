"use client"

import { Minus, Plus } from "lucide-react"
import { useRef, useState } from "react"

import { WhatsAppButton } from "@/components/kit"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { addonCost, packageMessage, packageTotal, rupees, validatePackage, type Errors, type PackageForm } from "@/lib/quote"
import { AGES, type Package } from "@/lib/types"

const today = () => new Date().toLocaleDateString("en-CA")

function Err({ id, e }: { id: string; e: Errors }) {
  return e[id] ? <p role="alert" className="mt-1 text-sm text-destructive">{e[id]}</p> : null
}

export function PackageQuoteForm({ pkg, phone, stars, onStars }: { pkg: Package; phone: string; stars: 3 | 4 | 5; onStars: (s: 3 | 4 | 5) => void }) {
  const [f, setF] = useState<Omit<PackageForm, "stars">>({ name: "", mobile: "", email: "", date: "", counts: { adult: 2, child: 0, toddler: 0, infant: 0 }, addons: [], notes: "" })
  const [errors, setErrors] = useState<Errors>({})
  const root = useRef<HTMLFormElement>(null)
  const full: PackageForm = { ...f, stars }
  const set = (patch: Partial<typeof f>) => setF((p) => ({ ...p, ...patch }))
  const count = (k: keyof PackageForm["counts"], d: number) => set({ counts: { ...f.counts, [k]: Math.max(0, f.counts[k] + d) } })
  const toggle = (id: string) => set({ addons: f.addons.includes(id) ? f.addons.filter((x) => x !== id) : [...f.addons, id] })

  const check = () => {
    const e = validatePackage(full)
    setErrors(e)
    if (Object.keys(e).length) {
      requestAnimationFrame(() => root.current?.querySelector<HTMLElement>("[role=alert]")?.scrollIntoView({ block: "center", behavior: "smooth" }))
      return false
    }
    return true
  }

  return (
    <form ref={root} onSubmit={(e) => e.preventDefault()} noValidate className="grid gap-5 rounded-2xl border bg-card p-4 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div><Label htmlFor="pq-name">Name</Label><Input id="pq-name" value={f.name} onChange={(e) => set({ name: e.target.value })} aria-invalid={!!errors.name} autoComplete="name" /><Err id="name" e={errors} /></div>
        <div><Label htmlFor="pq-mobile">Mobile</Label><Input id="pq-mobile" type="tel" value={f.mobile} onChange={(e) => set({ mobile: e.target.value })} aria-invalid={!!errors.mobile} autoComplete="tel" /><Err id="mobile" e={errors} /></div>
        <div><Label htmlFor="pq-email">Email (optional)</Label><Input id="pq-email" type="email" value={f.email} onChange={(e) => set({ email: e.target.value })} aria-invalid={!!errors.email} autoComplete="email" /><Err id="email" e={errors} /></div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><Label htmlFor="pq-date">Travel date</Label><Input id="pq-date" type="date" min={today()} value={f.date} onChange={(e) => set({ date: e.target.value })} /></div>
        {pkg.tiers.length > 1 && (
          <div>
            <Label htmlFor="pq-tier">Hotel tier</Label>
            <select id="pq-tier" value={stars} onChange={(e) => onStars(Number(e.target.value) as 3 | 4 | 5)} className="h-11 w-full rounded-lg border border-input bg-card px-3 text-base">
              {pkg.tiers.map((t) => <option key={t.stars} value={t.stars}>{t.stars}★ hotels</option>)}
            </select>
          </div>
        )}
      </div>

      <div>
        <p className="mb-2 text-sm font-medium">Who is travelling</p>
        <div className="grid gap-3 sm:grid-cols-4">
          {AGES.map(({ key, label }) => (
            <div key={key} className="flex items-center justify-between rounded-lg border px-3 py-2 sm:flex-col sm:gap-2">
              <span className="text-sm">{label}</span>
              <span className="flex items-center gap-3">
                <button type="button" aria-label={`Fewer ${label}`} onClick={() => count(key, -1)} className="flex size-8 items-center justify-center rounded-full border hover:bg-muted"><Minus className="size-4" /></button>
                <output aria-label={`${label} count`} className="w-5 text-center font-semibold">{f.counts[key]}</output>
                <button type="button" aria-label={`More ${label}`} onClick={() => count(key, 1)} className="flex size-8 items-center justify-center rounded-full border hover:bg-muted"><Plus className="size-4" /></button>
              </span>
            </div>
          ))}
        </div>
        <Err id="adult" e={errors} />
      </div>

      {pkg.addons.length > 0 && (
        <fieldset>
          <legend className="mb-2 text-sm font-medium">Add-ons</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {pkg.addons.map((a) => (
              <label key={a.id} className="flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 has-[:checked]:border-primary has-[:checked]:bg-primary/5">
                <input type="checkbox" checked={f.addons.includes(a.id)} onChange={() => toggle(a.id)} className="size-4 accent-primary" />
                <span className="flex-1 text-sm">{a.name}</span>
                <span className="text-sm font-medium">+{rupees(addonCost(a, f.counts))}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <div><Label htmlFor="pq-notes">Special requests</Label><Textarea id="pq-notes" value={f.notes} onChange={(e) => set({ notes: e.target.value })} /></div>

      <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center justify-between gap-3 rounded-b-2xl border-t bg-card/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        <p><span className="block text-xs text-muted-foreground">Estimated total</span><span data-testid="pq-total" className="text-2xl font-semibold">{rupees(packageTotal(pkg, full))}</span></p>
        <WhatsAppButton variant="solid" label="Get quote" phone={phone} onBeforeOpen={check} text={() => packageMessage(pkg, full)} />
      </div>
    </form>
  )
}
