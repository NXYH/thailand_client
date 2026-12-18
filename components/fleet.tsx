"use client"

import { ArrowRight, Luggage, Users } from "lucide-react"
import { useState } from "react"

import { AddToTrip } from "@/components/add-to-trip"
import { Chip, Pills, PriceTag, Stepper, surface, useDraft, WhatsAppButton } from "@/components/kit"
import { useQuoteSender } from "@/components/quote-ready"
import { Reveal } from "@/components/reveal"
import { Slideshow } from "@/components/slideshow"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { carKey } from "@/lib/cart"
import { CLASSES, fitsGroup, PREMIUM_MAX, rupees, SERVICES, transferPrice, transferQuote, validateTransfer, vehicleClassFor, waNumbers, type Errors, type TransferForm } from "@/lib/quote"
import { contact, fleet, transfers } from "@/lib/store"

const EMPTY: TransferForm = { name: "", mobile: "", email: "", service: "airport", pickup: "", zone: "", date: "", time: "", flight: "", adults: 2, kids: 0, days: 1, premium: false, remarks: "" }
const PICKUP: Record<TransferForm["service"], string> = { airport: "e.g. Phuket Airport (HKT)", hotel: "e.g. your hotel in Patong", driver: "e.g. your hotel in Patong" }
const today = () => new Date().toLocaleDateString("en-CA")
const select = "h-12 w-full rounded-xl border border-input bg-card px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive"

export function FleetBrowser() {
  const vehicles = fleet.use()
  const cfg = transfers.use()
  const c = contact.use()
  const whatsapp = waNumbers(c)
  const gstPercent = c.gstPercent
  const send = useQuoteSender()
  const [f, setF] = useDraft<TransferForm>("draft-transfer", EMPTY)
  const [errors, setErrors] = useState<Errors>({})

  const set = <K extends keyof TransferForm>(k: K, v: TransferForm[K]) => setF((p) => ({ ...p, [k]: v }))
  const pax = f.adults + f.kids
  const cls = vehicleClassFor(pax, f.premium)
  const price = transferPrice(cfg, f)
  const shown = fitsGroup(vehicles, pax)
  const driver = f.service === "driver"

  const submit = () => {
    const e = validateTransfer(f)
    setErrors(e)
    const first = Object.keys(e)[0]
    if (first) {
      const el = document.getElementById(`fleet-${first}`)
      el?.scrollIntoView({ behavior: "smooth", block: "center" })
      el?.focus({ preventScroll: true })
      return
    }
    send(transferQuote(cfg, f, gstPercent, whatsapp.fleet))
  }

  const err = (k: string) => errors[k] && <p role="alert" className="text-sm text-destructive">{errors[k]}</p>
  const field = (k: "pickup" | "date" | "time" | "flight" | "name" | "mobile" | "email", label: string, props: React.ComponentProps<"input">) => (
    <div className="space-y-1.5">
      <Label htmlFor={`fleet-${k}`}>{label}</Label>
      <Input id={`fleet-${k}`} aria-invalid={!!errors[k]} value={f[k] ?? ""} onChange={(e) => set(k, e.target.value)} {...props} />
      {err(k)}
    </div>
  )

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[24rem_1fr] lg:items-start">
      <form id="fleet-form" onSubmit={(e) => e.preventDefault()} noValidate className={surface + " min-w-0 scroll-mt-24 space-y-4 p-5 sm:p-6 lg:sticky lg:top-24"}>
        <div>
          <h2 className="font-display text-2xl">Book a transfer</h2>
          <p className="mt-1 text-sm text-muted-foreground">For one journey, or a driver for set days in one area. Fixed prices, and we pick the right vehicle for your group.</p>
        </div>
        <Pills label="Service" value={f.service} onChange={(v) => set("service", v)} options={SERVICES.map((s) => ({ value: s.key, label: s.label }))} className="-mx-1" />
        {field("pickup", "Pick-up point", { placeholder: PICKUP[f.service] })}
        <div className="space-y-1.5">
          <Label htmlFor="fleet-zone">{driver ? "Area" : "Drop-off area"}</Label>
          <select id="fleet-zone" className={select} aria-invalid={!!errors.zone} value={f.zone} onChange={(e) => set("zone", e.target.value)}>
            <option value="">Choose an area</option>
            {cfg.zones.map((z) => <option key={z}>{z}</option>)}
          </select>
          {err("zone")}
        </div>
        <div className="grid grid-cols-2 gap-3">
          {field("date", "Travel date", { type: "date", min: today() })}
          {field("time", f.service === "airport" ? "Landing time" : "Time (optional)", { type: "time" })}
        </div>
        {f.service === "airport" && field("flight", "Flight number (optional)", { placeholder: "e.g. 6E 1071", autoComplete: "off" })}
        <div className="grid gap-3">
          <div id="fleet-adults" tabIndex={-1}><Stepper label="Adults" min={1} value={f.adults} onChange={(n) => set("adults", n)} /></div>
          <Stepper label="Kids (each needs a seat)" value={f.kids} onChange={(n) => set("kids", n)} />
          {driver && <div id="fleet-days" tabIndex={-1}><Stepper label="Days" min={1} value={f.days} onChange={(n) => set("days", n)} /></div>}
          {err("adults")}
        </div>

        {cls ? (
          <div className="rounded-2xl bg-sand p-4" aria-live="polite">
            <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">Your vehicle</p>
            <p data-testid="fleet-class" className="font-semibold">{CLASSES.find((c) => c.key === cls)!.label} <span className="font-normal text-muted-foreground">for {pax} {pax === 1 ? "passenger" : "passengers"}</span></p>
            {pax <= PREMIUM_MAX && (
              <label className="mt-2 flex min-h-11 cursor-pointer items-center gap-3">
                <input type="checkbox" checked={f.premium} onChange={(e) => set("premium", e.target.checked)} className="size-5 accent-primary" />
                <span>Upgrade to a premium car</span>
              </label>
            )}
          </div>
        ) : (
          <div className="rounded-2xl bg-sand p-4">
            <p className="font-semibold">Groups above 10 need more than one vehicle</p>
            <p className="mt-1 mb-3 text-sm text-muted-foreground">Message us and we will arrange them together.</p>
            <WhatsAppButton phone={whatsapp.fleet} variant="solid" label="Message us" text={[`Hi, I need transport for a group of ${pax} people.`, f.pickup.trim() && `Pick-up: ${f.pickup.trim()}`, f.zone && `Area: ${f.zone}`, f.date && `Date: ${f.date}`].filter(Boolean).join("\n")} />
          </div>
        )}

        {/* Above 10 people there is no fixed price to quote, so the form ends at the message above. */}
        {cls && <>
        {field("name", "Your name", { autoComplete: "name" })}
        {field("mobile", "Contact number", { type: "tel", inputMode: "tel", autoComplete: "tel" })}
        {field("email", "Email (optional)", { type: "email", inputMode: "email", autoComplete: "email" })}
        <div className="space-y-1.5">
          <Label htmlFor="fleet-remarks">Remarks (optional)</Label>
          <Textarea id="fleet-remarks" value={f.remarks} placeholder="Child seat, extra luggage, a stop on the way..." onChange={(e) => set("remarks", e.target.value)} />
        </div>
        </>}

        {cls && (
          <div className="-mx-5 -mb-5 flex flex-wrap items-center justify-between gap-3 rounded-b-3xl bg-sand px-5 py-4 sm:-mx-6 sm:-mb-6 sm:px-6">
            <p className="leading-tight">
              <span className="block text-xs text-muted-foreground">{f.zone ? `Fixed price, plus ${gstPercent}% GST` : "Choose an area to see the price"}</span>
              <span key={price} data-testid="fleet-price" className="rise block font-display text-2xl tabular-nums">{!f.zone ? "–" : price ? rupees(price) : "On request"}</span>
            </p>
            <Button type="button" variant="sun" size="lg" className="font-semibold" onClick={submit}>Get my quote <ArrowRight /></Button>
          </div>
        )}
      </form>

      <div>
        <h2 className="font-display text-2xl">Or keep a car for the whole trip</h2>
        <p className="mt-1 mb-5 min-h-6 text-muted-foreground" aria-live="polite">
          {shown.length > 0 ? `${shown.length} ${shown.length === 1 ? "vehicle fits" : "vehicles fit"} ${pax} ${pax === 1 ? "person" : "people"}. Add one to your trip and tell us how many days you need it.` : "No single vehicle fits this group. Message us and we will arrange more than one."}
        </p>
        <Reveal key={shown.map((v) => v.id).join()} stagger className="grid gap-6 sm:grid-cols-2">
          {shown.map((v) => (
            <article key={v.id} data-testid="vehicle" className={surface + " flex flex-col overflow-hidden"}>
              <Slideshow images={v.images} alt={v.name} dots hoverPlay className="aspect-[16/10] bg-muted" />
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
                  {v.features.slice(0, 2).map((x) => <Chip key={x}>{x}</Chip>)}
                  {v.features.length > 2 && <Chip>+{v.features.length - 2} more</Chip>}
                </div>
                <AddToTrip id={carKey(v.id)} name={v.name} className="mt-auto w-full" />
              </div>
            </article>
          ))}
        </Reveal>
      </div>
    </div>
  )
}
