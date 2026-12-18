"use client"

import { Plus, Trash2 } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

import { ImagesField, NumberField, TextField, Toggle } from "@/components/admin/fields"
import { PoliciesEditor } from "@/components/admin/policies"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { validEmail } from "@/lib/quote"
import { contact } from "@/lib/store"
import type { Contact } from "@/lib/types"

type Details = Omit<Contact, "policies">

function Form({ initial }: { initial: Contact }) {
  const { policies: _policies, ...rest } = initial
  void _policies
  const [c, setC] = useState<Details>(rest)
  const [saving, setSaving] = useState(false)
  const set = (p: Partial<Details>) => setC({ ...c, ...p })
  const wa = (k: keyof Contact["whatsapp"], label: string) => (
    <TextField label={label} type="tel" value={c.whatsapp[k]} onChange={(v) => set({ whatsapp: { ...c.whatsapp, [k]: v } })} hint="Country code first, e.g. +66 81 234 5678" />
  )
  const social = (k: keyof Contact["socials"], label: string) => (
    <TextField label={label} value={c.socials[k]} onChange={(v) => set({ socials: { ...c.socials, [k]: v } })} />
  )
  const stat = (k: keyof Contact["stats"], label: string) => (
    <NumberField label={label} min={0} value={c.stats[k]} onChange={(v) => set({ stats: { ...c.stats, [k]: v } })} />
  )
  const setListing = (i: number, p: Partial<Contact["listings"][number]>) => set({ listings: c.listings.map((l, j) => (j === i ? { ...l, ...p } : l)) })

  const save = async () => {
    if ([c.stats.rating, ...c.listings.map((l) => l.rating)].some((r) => r !== null && (r < 0 || r > 5))) return void toast.error("Ratings go from 0 to 5. Fix the rating fields and save again.")
    if (!c.name.trim()) return void toast.error("Enter the company name.")
    if (!validEmail(c.email.trim())) return void toast.error("That email address doesn't look right.")
    if (!c.whatsapp.packages.trim() && !c.phone.trim()) return void toast.error("Enter a phone or the general WhatsApp number, or enquiries have nowhere to go.")
    setSaving(true)
    // Re-read policies so saving here never overwrites edits made in the Policy pages card.
    const ok = await contact.set({ ...c, policies: contact.get().policies })
    setSaving(false)
    if (ok) toast.success("Saved")
  }

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader><CardTitle>Brand</CardTitle></CardHeader>
        <CardContent className="grid gap-4">
          <TextField label="Company name" value={c.name} onChange={(name) => set({ name })} />
          <TextField label="Tagline" value={c.tagline} onChange={(tagline) => set({ tagline })} />
          <ImagesField label="Logo (optional)" max={1} value={c.logo ? [c.logo] : []} onChange={(v) => set({ logo: v[0] })} />
          <TextField label="About" textarea value={c.about} onChange={(about) => set({ about })} />
          <TextField label="TAT licence number" value={c.tatLicence} onChange={(tatLicence) => set({ tatLicence })} />
          <NumberField label="GST on quotes (%)" min={0} value={c.gstPercent} onChange={(n) => set({ gstPercent: n ?? 0 })} />
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Contact</CardTitle></CardHeader>
        <CardContent className="grid gap-4">
          <TextField label="Address" value={c.address} onChange={(address) => set({ address })} />
          <TextField label="Phone" type="tel" value={c.phone} onChange={(phone) => set({ phone })} />
          <TextField label="Email" type="email" value={c.email} onChange={(email) => set({ email })} />
          <TextField label="Opening hours" value={c.hours} onChange={(hours) => set({ hours })} />
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>WhatsApp numbers</CardTitle></CardHeader>
        <CardContent className="grid gap-4">
          {wa("tours", "Day tours (blank uses the general number)")}
          {wa("packages", "Packages (also the general number)")}
          {wa("fleet", "Fleet (blank uses the general number)")}
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Social links</CardTitle></CardHeader>
        <CardContent className="grid gap-4">
          {social("instagram", "Instagram URL")}
          {social("facebook", "Facebook URL")}
          {social("youtube", "YouTube URL")}
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Why choose us numbers</CardTitle></CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          {stat("travellers", "Travellers served")}
          {stat("rating", "Average rating")}
          {stat("years", "Years running")}
          <p className="text-xs text-muted-foreground sm:col-span-3">A card is hidden on the site while its number is empty.</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Rating listings</CardTitle></CardHeader>
        <CardContent className="grid gap-4">
          {c.listings.map((l, i) => (
            <div key={i} className="grid gap-3 rounded-lg border p-3 sm:grid-cols-2">
              <TextField label="Name" value={l.name} onChange={(name) => setListing(i, { name })} />
              <NumberField label="Rating" min={0} value={l.rating} onChange={(rating) => setListing(i, { rating })} />
              <TextField label="Link" value={l.url} onChange={(url) => setListing(i, { url })} />
              <div className="flex items-end justify-between gap-2 pb-2">
                <Toggle label="Sample figure" checked={l.sample} onChange={(sample) => setListing(i, { sample })} />
                <Button variant="ghost" size="icon-sm" aria-label="Remove listing" onClick={() => set({ listings: c.listings.filter((_, j) => j !== i) })}><Trash2 /></Button>
              </div>
            </div>
          ))}
          <div><Button variant="outline" onClick={() => set({ listings: [...c.listings, { name: "", rating: null, url: "", sample: false }] })}><Plus /> Add listing</Button></div>
        </CardContent>
      </Card>
      <div><Button size="lg" onClick={save} disabled={saving}>Save contact info</Button></div>
      <Card>
        <CardHeader><CardTitle>Policy pages</CardTitle></CardHeader>
        <CardContent><PoliciesEditor /></CardContent>
      </Card>
    </div>
  )
}

export function ContactAdmin() {
  const ready = contact.useReady()
  const c = contact.use()
  // Mount the form only after storage has loaded so it starts from saved values.
  return ready ? <Form initial={c} /> : <p className="text-muted-foreground">Loading…</p>
}
