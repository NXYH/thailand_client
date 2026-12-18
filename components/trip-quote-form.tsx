"use client"

import { ArrowRight } from "lucide-react"
import { useState } from "react"

import { Stepper, useDraft } from "@/components/kit"
import { useQuoteSender } from "@/components/quote-ready"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { tripCount, type TripItems } from "@/lib/cart"
import { rupees, tripQuote, tripTotal, validateTour, waNumbers, type Errors, type TourForm } from "@/lib/quote"
import { contact } from "@/lib/store"
import { cn } from "@/lib/utils"

const blank: TourForm = { name: "", mobile: "", email: "", date: "", adults: 2, children: 0, pickup: "", notes: "", days: 1 }
const today = () => new Date().toLocaleDateString("en-CA")

/** One enquiry for whatever is in `items`. Trip details first, contact details last. `stickyTotal` pins the total and send button to the bottom of a scrolling sheet. */
export function TripQuoteForm({ items, stickyTotal, onSent }: { items: TripItems; stickyTotal?: boolean; onSent?: () => void }) {
  const send = useQuoteSender()
  const [f, setF] = useDraft<TourForm>("draft-trip", blank)
  const [errors, setErrors] = useState<Errors>({})
  const c = contact.use()
  const wa = waNumbers(c)
  const gstPercent = c.gstPercent
  const days = f.days ?? 1
  const total = tripTotal(items, f.adults, f.children, days)
  const phone = items.packages.length ? wa.packages : items.tours.length ? wa.tours : wa.fleet
  const set = (k: keyof TourForm, v: string | number) => setF((p) => ({ ...p, [k]: v }))

  const text = (k: "name" | "mobile" | "email" | "date" | "pickup", label: string, props: React.ComponentProps<"input"> = {}) => (
    <div className="space-y-1.5">
      <Label htmlFor={`q-${k}`}>{label}</Label>
      <Input id={`q-${k}`} value={f[k]} aria-invalid={!!errors[k]} onChange={(e) => set(k, e.target.value)} {...props} />
      {errors[k] && <p role="alert" className="text-sm text-destructive">{errors[k]}</p>}
    </div>
  )

  return (
    <form noValidate onSubmit={(e) => e.preventDefault()} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {text("date", "Travel date", { type: "date", min: today() })}
        {text("pickup", "Hotel or pickup area", { placeholder: "e.g. Patong, Phuket", autoComplete: "off" })}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div id="q-adults" tabIndex={-1}><Stepper label="Adults" min={1} value={f.adults} onChange={(n) => set("adults", n)} /></div>
        <Stepper label="Children (under 12)" value={f.children} onChange={(n) => set("children", n)} />
        {items.cars.length > 0 && <Stepper label="Days with the car" min={1} value={days} onChange={(n) => set("days", n)} />}
      </div>
      {errors.adults && <p role="alert" className="text-sm text-destructive">{errors.adults}</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        {text("name", "Your name", { autoComplete: "name" })}
        {text("mobile", "Mobile", { type: "tel", inputMode: "tel", autoComplete: "tel" })}
      </div>
      {text("email", "Email (optional)", { type: "email", inputMode: "email", autoComplete: "email" })}
      <div className="space-y-1.5">
        <Label htmlFor="q-notes">Anything we should know? (optional)</Label>
        <Textarea id="q-notes" value={f.notes} placeholder="Vegetarian or Jain meals, a wheelchair, a birthday..." onChange={(e) => set("notes", e.target.value)} />
      </div>
      <div className={cn("flex flex-wrap items-center justify-between gap-3", stickyTotal && "sticky bottom-0 -mx-5 border-t bg-card/95 px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur")}>
        <p className="leading-tight">
          <span className="block text-xs text-muted-foreground">Estimated total, plus {gstPercent}% GST</span>
          <span key={total} className="rise block font-display text-2xl tabular-nums">{rupees(total)}</span>
        </p>
        <Button
          type="button"
          variant="sun"
          size="lg"
          className="font-semibold"
          onClick={() => {
            const e = validateTour(f)
            setErrors(e)
            const first = Object.keys(e)[0]
            if (first) {
              const el = document.getElementById(`q-${first}`)
              el?.scrollIntoView({ block: "center" })
              return void el?.focus({ preventScroll: true })
            }
            if (tripCount(items) > 0) send(tripQuote(items, f, gstPercent, phone)).then(onSent)
          }}
        >
          Get my quote <ArrowRight />
        </Button>
      </div>
    </form>
  )
}
