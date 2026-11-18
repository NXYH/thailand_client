"use client"

import { Luggage, Users } from "lucide-react"
import { useState } from "react"

import { Chip, WhatsAppButton } from "@/components/kit"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { contact, fleet } from "@/lib/store"
import { fitsGroup, fleetMessage, rupees, validateFleet, whatsappUrl, type FleetForm } from "@/lib/quote"
import type { Vehicle } from "@/lib/types"

const EMPTY: FleetForm = { name: "", mobile: "", email: "", people: 2, boarding: "", dropoff: "", days: 1, date: "" }

// ponytail: native scroll-snap strip instead of embla; fine for 2-4 photos.
function Photos({ v }: { v: Vehicle }) {
  return (
    <div className="flex aspect-[4/3] snap-x snap-mandatory overflow-x-auto bg-muted [scrollbar-width:none]">
      {v.images.map((src, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={i} src={src} alt={`${v.name} photo ${i + 1}`} loading="lazy" className="size-full shrink-0 snap-center object-cover" />
      ))}
    </div>
  )
}

export function FleetBrowser() {
  const vehicles = fleet.use()
  const wa = contact.use().whatsapp.fleet
  const [form, setForm] = useState<FleetForm>(EMPTY)
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({})

  const set = <K extends keyof FleetForm>(k: K, v: FleetForm[K]) => setForm((f) => ({ ...f, [k]: v }))
  const num = (k: "people" | "days") => (e: React.ChangeEvent<HTMLInputElement>) => set(k, e.target.valueAsNumber || 0)
  const shown = fitsGroup(vehicles, form.people)

  const check = () => {
    const e = validateFleet(form)
    setErrors(e)
    const first = Object.keys(e)[0]
    if (first) {
      const el = document.getElementById(`fleet-${first}`)
      el?.scrollIntoView({ behavior: "smooth", block: "center" })
      el?.focus({ preventScroll: true })
    }
    return !first
  }

  const field = (k: keyof FleetForm, label: string, props: React.ComponentProps<"input">) => (
    <div className="space-y-1.5">
      <Label htmlFor={`fleet-${k}`}>{label}</Label>
      <Input id={`fleet-${k}`} aria-invalid={!!errors[k]} {...props} />
      {errors[k] && <p role="alert" className="text-sm text-destructive">{errors[k]}</p>}
    </div>
  )

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[22rem_1fr] lg:items-start">
      <form onSubmit={(e) => e.preventDefault()} noValidate className="space-y-4 rounded-2xl border bg-card p-5 lg:sticky lg:top-24">
        <h2 className="font-display text-3xl tracking-wide">Your trip</h2>
        {field("name", "Name", { value: form.name, onChange: (e) => set("name", e.target.value), autoComplete: "name" })}
        {field("mobile", "Mobile", { type: "tel", value: form.mobile, onChange: (e) => set("mobile", e.target.value), autoComplete: "tel" })}
        {field("email", "Email (optional)", { type: "email", value: form.email, onChange: (e) => set("email", e.target.value), autoComplete: "email" })}
        <div className="grid grid-cols-2 gap-3">
          {field("people", "People", { type: "number", min: 1, value: form.people || "", onChange: num("people") })}
          {field("days", "Days", { type: "number", min: 1, value: form.days || "", onChange: num("days") })}
        </div>
        {field("boarding", "Boarding point", { value: form.boarding, onChange: (e) => set("boarding", e.target.value), placeholder: "e.g. Phuket Airport" })}
        {field("dropoff", "Drop-off point", { value: form.dropoff, onChange: (e) => set("dropoff", e.target.value), placeholder: "e.g. Patong hotel" })}
        {field("date", "Travel date", { type: "date", value: form.date, onChange: (e) => set("date", e.target.value) })}
      </form>

      <div>
        <p className="mb-4 min-h-6 font-medium" aria-live="polite">
          {form.people >= 1 && shown.length > 0 && `${shown.length} ${shown.length === 1 ? "vehicle fits" : "vehicles fit"} ${form.people} ${form.people === 1 ? "person" : "people"}`}
        </p>
        {shown.length === 0 ? (
          <div className="rounded-2xl border bg-muted/40 p-8 text-center">
            <p className="font-display text-3xl">Need a bigger group?</p>
            <p className="mt-1 mb-4 text-muted-foreground">We can arrange several vehicles together.</p>
            <a
              href={whatsappUrl(wa, `Hi, I need vehicles for a group of ${form.people} people.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center rounded-lg bg-[#0f7a40] px-5 font-medium text-white hover:bg-[#0d6b38]"
            >
              Message us
            </a>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2">
            {shown.map((v) => (
              <article key={v.id} data-testid="vehicle" className="flex flex-col overflow-hidden rounded-2xl border bg-card">
                <Photos v={v} />
                <div className="flex flex-1 flex-col gap-3 p-4">
                  <div>
                    <p className="text-xs font-medium tracking-wide text-primary uppercase">{v.type}</p>
                    <h3 className="text-lg font-semibold">{v.name}</h3>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Chip icon={<Users className="size-4" />}>{v.seats} seats</Chip>
                    <Chip icon={<Luggage className="size-4" />}>{v.bags} bags</Chip>
                    {v.features.map((f) => <Chip key={f}>{f}</Chip>)}
                  </div>
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-2">
                    <p><span className="text-xs text-muted-foreground">from </span><span className="text-xl font-semibold">{rupees(v.pricePerDay)}</span><span className="text-sm text-muted-foreground"> / day</span></p>
                    <WhatsAppButton phone={wa} variant="solid" label="Get quote on WhatsApp" onBeforeOpen={check} text={() => fleetMessage(v, form)} />
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
