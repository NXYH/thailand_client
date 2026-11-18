"use client"

import { useState } from "react"

import { WhatsAppButton } from "@/components/kit"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { contact } from "@/lib/store"
import { rupees, tourMessage, tourTotal, validateTour, type Errors, type TourForm } from "@/lib/quote"
import type { DayTour } from "@/lib/types"

const blank: TourForm = { name: "", mobile: "", email: "", date: "", adults: 2, children: 0, pickup: "", notes: "" }

export function TourQuoteForm({ tours }: { tours: DayTour[] }) {
  const [f, setF] = useState<TourForm>(blank)
  const [errors, setErrors] = useState<Errors>({})
  const phone = contact.use().whatsapp.tours
  const set = (k: keyof TourForm, v: string | number) => setF((p) => ({ ...p, [k]: v }))
  const total = tours.reduce((s, t) => s + tourTotal(t, f.adults, f.children), 0)

  const text = (k: keyof TourForm, label: string, type = "text") => (
    <div className="space-y-1.5">
      <Label htmlFor={`q-${k}`}>{label}</Label>
      <Input id={`q-${k}`} type={type} value={String(f[k])} aria-invalid={!!errors[k]} onChange={(e) => set(k, type === "number" ? Math.max(0, Math.floor(+e.target.value || 0)) : e.target.value)} />
      {errors[k] && <p role="alert" className="text-sm text-destructive">{errors[k]}</p>}
    </div>
  )

  return (
    <form noValidate onSubmit={(e) => e.preventDefault()} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {text("name", "Name")}
        {text("mobile", "Mobile", "tel")}
        {text("email", "Email (optional)", "email")}
        {text("date", "Travel date", "date")}
        {text("adults", "Adults", "number")}
        {text("children", "Children", "number")}
      </div>
      {text("pickup", "Hotel or pickup location")}
      <div className="space-y-1.5">
        <Label htmlFor="q-notes">Special requests</Label>
        <Textarea id="q-notes" value={f.notes} onChange={(e) => set("notes", e.target.value)} />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="leading-tight"><span className="block text-xs text-muted-foreground">Estimated total</span><span className="text-xl font-semibold">{rupees(total)}</span></p>
        <WhatsAppButton
          phone={phone}
          variant="solid"
          label="Get quote"
          onBeforeOpen={() => {
            const e = validateTour(f)
            setErrors(e)
            return Object.keys(e).length === 0 && tours.length > 0
          }}
          text={() => tourMessage(tours, f)}
        />
      </div>
    </form>
  )
}
