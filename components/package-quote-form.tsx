"use client"

import { useRef, useState } from "react"

import { ArrowRight } from "lucide-react"

import { Stepper, surface, useDraft } from "@/components/kit"
import { useQuoteSender } from "@/components/quote-ready"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { addonCost, packageQuote, packageTotal, rupees, validatePackage, type Errors, type PackageForm } from "@/lib/quote"
import { contact } from "@/lib/store"
import { AGES, type Package } from "@/lib/types"

const today = () => new Date().toLocaleDateString("en-CA")

function Err({ id, e }: { id: string; e: Errors }) {
  return e[id] ? <p role="alert" className="mt-1 text-sm text-destructive">{e[id]}</p> : null
}

export function PackageQuoteForm({ pkg, phone, stars, tierPills, hotels }: { pkg: Package; phone: string; stars: 3 | 4 | 5; tierPills?: React.ReactNode; hotels?: Record<string, string> }) {
  const send = useQuoteSender()
  const { gstPercent } = contact.use()
  const [f, setF] = useDraft<Omit<PackageForm, "stars" | "hotels">>(`draft-pkg-${pkg.id}`, { name: "", mobile: "", email: "", date: "", counts: { adult: 2, child: 0, toddler: 0, infant: 0 }, addons: [], notes: "" })
  const [errors, setErrors] = useState<Errors>({})
  const root = useRef<HTMLFormElement>(null)
  const full: PackageForm = { ...f, stars, hotels }
  const set = (patch: Partial<typeof f>) => setF((p) => ({ ...p, ...patch }))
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
    <form ref={root} onSubmit={(e) => e.preventDefault()} noValidate className={surface + " grid grid-cols-1 gap-6 p-5 sm:p-8"}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5"><Label htmlFor="pq-date">Travel date</Label><Input id="pq-date" type="date" min={today()} value={f.date} aria-invalid={!!errors.date} onChange={(e) => set({ date: e.target.value })} /><Err id="date" e={errors} /></div>
        {tierPills && <div className="min-w-0 space-y-1.5"><p className="text-sm font-medium">Hotel tier</p>{tierPills}</div>}
      </div>

      <div>
        <p className="mb-2 text-sm font-medium">Who is travelling</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {AGES.map(({ key, label }) => <Stepper key={key} label={label} min={key === "adult" ? 1 : 0} value={f.counts[key]} onChange={(n) => set({ counts: { ...f.counts, [key]: n } })} />)}
        </div>
        <Err id="adult" e={errors} />
      </div>

      {pkg.addons.length > 0 && (
        <fieldset>
          <legend className="mb-2 text-sm font-medium">Add-ons</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {pkg.addons.map((a) => (
              <label key={a.id} className="flex min-h-13 cursor-pointer items-center gap-3 rounded-2xl px-4 py-2.5 ring-1 ring-ink/10 transition-colors has-[:checked]:bg-sand has-[:checked]:ring-2 has-[:checked]:ring-primary">
                <input type="checkbox" checked={f.addons.includes(a.id)} onChange={() => toggle(a.id)} className="size-5 accent-primary" />
                <span className="flex-1 leading-snug">{a.name}<span className="block text-sm text-muted-foreground">{a.description}</span></span>
                <span className="font-semibold tabular-nums">+{rupees(addonCost(a, f.counts))}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1.5"><Label htmlFor="pq-name">Your name</Label><Input id="pq-name" value={f.name} onChange={(e) => set({ name: e.target.value })} aria-invalid={!!errors.name} autoComplete="name" /><Err id="name" e={errors} /></div>
        <div className="space-y-1.5"><Label htmlFor="pq-mobile">Mobile</Label><Input id="pq-mobile" type="tel" inputMode="tel" value={f.mobile} onChange={(e) => set({ mobile: e.target.value })} aria-invalid={!!errors.mobile} autoComplete="tel" /><Err id="mobile" e={errors} /></div>
        <div className="space-y-1.5"><Label htmlFor="pq-email">Email (optional)</Label><Input id="pq-email" type="email" inputMode="email" value={f.email} onChange={(e) => set({ email: e.target.value })} aria-invalid={!!errors.email} autoComplete="email" /><Err id="email" e={errors} /></div>
      </div>
      <div className="space-y-1.5"><Label htmlFor="pq-notes">Anything we should know? (optional)</Label><Textarea id="pq-notes" value={f.notes} placeholder="Vegetarian or Jain meals, a birthday, connecting rooms..." onChange={(e) => set({ notes: e.target.value })} /></div>

      <div className="-mx-5 -mb-5 flex flex-wrap items-center justify-between gap-3 rounded-b-3xl bg-sand px-5 py-4 sm:-mx-8 sm:-mb-8 sm:px-8">
        <p><span className="block text-xs text-muted-foreground">Estimated total, {stars}★ hotels, plus {gstPercent}% GST</span><span key={packageTotal(pkg, full)} data-testid="pq-total" className="rise block font-display text-3xl tabular-nums">{rupees(packageTotal(pkg, full))}</span></p>
        <Button type="button" variant="sun" size="lg" className="font-semibold" onClick={() => check() && send(packageQuote(pkg, full, gstPercent, phone))}>Get my quote <ArrowRight /></Button>
      </div>
    </form>
  )
}
