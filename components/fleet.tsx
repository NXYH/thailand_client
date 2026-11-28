"use client"

import { Luggage, Users } from "lucide-react"
import { useState } from "react"

import { AddToTrip } from "@/components/add-to-trip"
import { Chip, PriceTag, Stepper, surface, WhatsAppButton } from "@/components/kit"
import { Reveal } from "@/components/reveal"
import { carKey } from "@/lib/cart"
import { Slideshow } from "@/components/slideshow"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { contact, fleet } from "@/lib/store"
import { fitsGroup, fleetMessage, validateFleet, type FleetForm } from "@/lib/quote"
import type { Vehicle } from "@/lib/types"

const EMPTY: FleetForm = { name: "", mobile: "", email: "", people: 2, boarding: "", dropoff: "", days: 1, date: "" }

const Photos = ({ v }: { v: Vehicle }) => <Slideshow images={v.images} alt={v.name} dots hoverPlay className="aspect-[16/10] bg-muted" />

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
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[22rem_1fr] lg:items-start">
      {/* On a phone the cars come first; these details are only needed to send the request. */}
      <form id="fleet-form" onSubmit={(e) => e.preventDefault()} noValidate className={surface + " order-last scroll-mt-24 space-y-4 p-6 lg:sticky lg:top-24 lg:order-first"}>
        <div>
          <h2 className="font-display text-2xl">Your trip details</h2>
          <p className="mt-1 text-sm text-muted-foreground">Fill this once, then tap “Get quote” on any car.</p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {field("people", "People", { type: "number", inputMode: "numeric", min: 1, value: form.people || "", onChange: num("people") })}
          {field("days", "Days", { type: "number", inputMode: "numeric", min: 1, value: form.days || "", onChange: num("days") })}
        </div>
        {field("date", "Travel date", { type: "date", value: form.date, onChange: (e) => set("date", e.target.value) })}
        {field("boarding", "Pickup point", { value: form.boarding, onChange: (e) => set("boarding", e.target.value), placeholder: "e.g. Phuket Airport" })}
        {field("dropoff", "Drop-off point", { value: form.dropoff, onChange: (e) => set("dropoff", e.target.value), placeholder: "e.g. Patong hotel" })}
        {field("name", "Your name", { value: form.name, onChange: (e) => set("name", e.target.value), autoComplete: "name" })}
        {field("mobile", "Mobile", { type: "tel", inputMode: "tel", value: form.mobile, onChange: (e) => set("mobile", e.target.value), autoComplete: "tel" })}
        {field("email", "Email (optional)", { type: "email", inputMode: "email", value: form.email, onChange: (e) => set("email", e.target.value), autoComplete: "email" })}
      </form>

      <div>
        <div className="mb-5 lg:hidden"><Stepper label="How many people?" min={1} value={form.people} onChange={(n) => set("people", n)} /></div>
        <p className="mb-4 min-h-6 font-medium" aria-live="polite">
          {form.people >= 1 && shown.length > 0 && `${shown.length} ${shown.length === 1 ? "vehicle fits" : "vehicles fit"} ${form.people} ${form.people === 1 ? "person" : "people"}`}
        </p>
        {shown.length === 0 ? (
          <div className="rounded-3xl bg-sand p-8 text-center">
            <p className="font-display text-3xl">Need a bigger group?</p>
            <p className="mt-1 mb-5 text-muted-foreground">We can arrange several vehicles together.</p>
            <WhatsAppButton phone={wa} variant="solid" size="lg" label="Message us" text={`Hi, I need vehicles for a group of ${form.people} people.`} />
          </div>
        ) : (
          <Reveal key={shown.map((v) => v.id).join()} stagger className="grid gap-6 sm:grid-cols-2">
            {shown.map((v) => (
              <article key={v.id} data-testid="vehicle" className={surface + " flex flex-col overflow-hidden"}>
                <Photos v={v} />
                <div className="flex flex-1 flex-col gap-3 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">{v.type}</p>
                      <h3 className="text-lg font-semibold">{v.name}</h3>
                    </div>
                    <PriceTag from price={v.pricePerDay} discountPrice={null} unit="/ day" />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Chip icon={<Users className="size-4" />}>{v.seats} seats</Chip>
                    <Chip icon={<Luggage className="size-4" />}>{v.bags} bags</Chip>
                    {v.features.slice(0, 2).map((f) => <Chip key={f}>{f}</Chip>)}
                    {v.features.length > 2 && <Chip>+{v.features.length - 2} more</Chip>}
                  </div>
                  <div className="mt-auto grid grid-cols-2 gap-2 pt-2">
                    <AddToTrip id={carKey(v.id)} name={v.name} />
                    <WhatsAppButton phone={wa} variant="solid" label="Get quote" onBeforeOpen={check} text={() => fleetMessage(v, form)} />
                  </div>
                </div>
              </article>
            ))}
          </Reveal>
        )}
      </div>
    </div>
  )
}
