"use client"

import { Check, Plane, X } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

import { Itinerary, type Stop } from "@/components/itinerary"
import { Chip, PriceTag, ProductCard, SectionHeading, WhatsAppButton } from "@/components/kit"
import { PackageQuoteForm } from "@/components/package-quote-form"
import { buttonVariants } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { cheapestTier, durationLabel, rupees, sale } from "@/lib/quote"
import { contact, packages } from "@/lib/store"
import { AGES, type Addon, type Package } from "@/lib/types"
import { cn } from "@/lib/utils"

const route = (p: Package) => [...new Set(p.days.flatMap((d) => d.places.map((x) => x.name)))]
const dur = (p: Package) => durationLabel(p.days.length, p.nights)
const flight = (p: Package) => (p.flightIncluded ? "Flight included" : "Flight not included")

export function PackagesList() {
  const all = packages.use().filter((p) => p.published)
  const phone = contact.use().whatsapp.packages
  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <SectionHeading eyebrow="Packages" title="Thailand holiday packages" sub="Stay, transfers and sightseeing sorted. Pick your hotel level and we handle the rest." />
      {all.length === 0 && <p className="text-muted-foreground">No packages yet. Message us on WhatsApp and we&apos;ll plan one for you.</p>}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {all.map((p) => (
          <ProductCard
            key={p.id} href={`/packages/${p.id}`} image={p.images[0]} badge={p.badge} eyebrow={dur(p)} title={p.title}
            meta={<><span className="w-full">{route(p).join(" • ")}</span><Chip icon={<Plane className="size-3.5" />}>{flight(p)}</Chip>{p.themes.map((t) => <Chip key={t}>{t}</Chip>)}</>}
            price={<PriceTag from {...cheapestTier(p)} />}
          >
            <div className="flex flex-col gap-2">
              <Link href={`/packages/${p.id}`} className={buttonVariants({ size: "sm" })}>View details</Link>
              <WhatsAppButton phone={phone} text={`Hi, I'd like to know more about the ${p.title} package.`} />
            </div>
          </ProductCard>
        ))}
      </div>
    </main>
  )
}

function AddonCard({ a }: { a: Addon }) {
  const [open, setOpen] = useState(false)
  const price = a.perPerson ? `from ${rupees(a.adult)} adult · ${rupees(a.child)} child` : `from ${rupees(a.adult)} per booking`
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="overflow-hidden rounded-2xl border bg-card text-left transition-all hover:-translate-y-1 hover:shadow-lg">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {a.image && <img src={a.image} alt={a.name} loading="lazy" className="aspect-[4/3] w-full object-cover" />}
        <span className="block p-4">
          <span className="text-xs font-medium tracking-wide text-primary uppercase">{a.type}</span>
          <span className="block font-semibold">{a.name}</span>
          <span className="text-sm text-muted-foreground">{price}</span>
        </span>
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogTitle>{a.name}</DialogTitle>
          <DialogDescription>{a.description}</DialogDescription>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {a.image && <img src={a.image} alt={a.name} className="max-h-60 w-full rounded-lg object-cover" />}
          <ul className="space-y-1 text-sm">
            <li>Adult: from {rupees(a.adult)}</li>
            {a.perPerson ? <><li>Child and toddler: from {rupees(a.child)}</li><li>Infant: free</li></> : <li>Priced once per booking</li>}
          </ul>
        </DialogContent>
      </Dialog>
    </>
  )
}

function toStops(p: Package): Stop[] {
  // A day with no places gets a 0,0 placeholder, which the map drops, so numbering still matches DAY n.
  const none = { id: "", name: "", lat: 0, lng: 0, description: "", activities: [], images: [] }
  return p.days.map((d) => ({
    label: `DAY ${d.n}`, title: d.title, summary: d.summary,
    // The parent keeps only coordinates so its body doesn't repeat the first place's gallery.
    place: { ...(d.places[0] ?? none), description: "", activities: [], images: [] },
    chips: [...(d.meals ? [{ icon: "meal" as const, text: d.meals }] : []), ...(d.overnight ? [{ icon: "bed" as const, text: d.overnight }] : [])],
    children: d.places.map((pl) => ({ label: "", title: pl.name, place: pl, summary: pl.description, chips: pl.duration ? [{ icon: "clock" as const, text: pl.duration }] : [] })),
  }))
}

export function PackageDetail({ id }: { id: string }) {
  const pkg = packages.use().find((p) => p.id === id && p.published)
  const ready = packages.useReady()
  const phone = contact.use().whatsapp.packages
  const [pick, setPick] = useState<3 | 4 | 5 | null>(null)
  if (!pkg) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-24 text-center sm:px-6">
        <h1 className="font-display text-5xl">{ready ? "Package not found" : "Loading"}</h1>
        {ready && <Link href="/packages" className={cn(buttonVariants(), "mt-6")}>See all packages</Link>}
      </main>
    )
  }
  const stars = pick && pkg.tiers.some((t) => t.stars === pick) ? pick : (pkg.tiers[0]?.stars ?? 3)
  const tier = pkg.tiers.find((t) => t.stars === stars)
  const hotels = pkg.hotels.filter((h) => h.stars === stars)
  const pics = [...new Set([...pkg.images, ...pkg.days.flatMap((d) => d.places.flatMap((x) => x.images))])].slice(0, 5)
  const pills = pkg.tiers.length >= 2 && (
    <div role="group" aria-label="Hotel tier" className="mb-5 flex gap-2">
      {pkg.tiers.map((t) => (
        <button key={t.stars} type="button" aria-pressed={t.stars === stars} onClick={() => setPick(t.stars)} className={cn("rounded-full border px-4 py-1.5 text-sm font-medium", t.stars === stars ? "border-primary bg-primary text-primary-foreground" : "hover:bg-muted")}>{t.stars}★</button>
      ))}
    </div>
  )
  const sec = "mx-auto max-w-6xl px-4 py-10 sm:px-6"

  return (
    <main>
      <section className={sec}>
        <div className="grid gap-2 overflow-hidden rounded-2xl lg:grid-cols-2">
          {pics[0] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={pics[0]} alt={pkg.title} className="aspect-[4/3] size-full object-cover lg:aspect-auto lg:h-[420px]" />
          ) : <div className="aspect-[4/3] w-full bg-primary/10 lg:aspect-auto lg:h-[420px]" />}
          <div className="hidden grid-cols-2 gap-2 lg:grid">
            {pics.slice(1, 5).map((s, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={i} src={s} alt={`${pkg.title} ${i + 2}`} className="h-[206px] w-full object-cover" />
            ))}
          </div>
        </div>
        <div className="mt-6 space-y-3">
          <p className="text-sm font-medium tracking-wide text-primary uppercase">{dur(pkg)}</p>
          <h1 className="font-display text-5xl tracking-wide sm:text-6xl">{pkg.title}</h1>
          <p className="text-muted-foreground">{route(pkg).join(" • ")}</p>
          {tier && <PriceTag from price={tier.prices.adult.price} discountPrice={tier.prices.adult.discountPrice} />}
          <div className="flex flex-wrap gap-2">
            <Chip icon={<Plane className="size-3.5" />}>{flight(pkg)}</Chip>
            {pkg.themes.map((t) => <Chip key={t}>{t}</Chip>)}
          </div>
          <p className="max-w-3xl">{pkg.description}</p>
        </div>
      </section>

      <section className={sec}>
        <SectionHeading title="Day by day" sub="What each day looks like, start to finish" />
        <Itinerary stops={toStops(pkg)} />
      </section>

      <section className={sec}>
        <SectionHeading title="What's covered" sub="Exactly what your price covers" />
        <div className="grid gap-6 md:grid-cols-2">
          {[{ t: "Included", l: pkg.inclusions, ok: true }, { t: "Not included", l: pkg.exclusions, ok: false }].map((c) => (
            <div key={c.t} className="rounded-2xl border bg-card p-5">
              <h3 className="mb-3 font-semibold">{c.t}</h3>
              <ul className="space-y-2 text-sm">
                {c.l.map((x, i) => (
                  <li key={i} className="flex gap-2">{c.ok ? <Check className="mt-0.5 size-4 shrink-0 text-primary" /> : <X className="mt-0.5 size-4 shrink-0 text-destructive" />}{x}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className={sec}>
        <SectionHeading title="Where you'll stay" sub="Hotels matched to your tier" />
        {pills}
        <div data-testid="hotels" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {hotels.map((h) => (
            <div key={h.id} className="overflow-hidden rounded-2xl border bg-card">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {h.image && <img src={h.image} alt={h.name} loading="lazy" className="aspect-[4/3] w-full object-cover" />}
              <div className="space-y-1 p-4">
                <p className="font-semibold">{h.name}</p>
                <p className="text-sm text-muted-foreground">{h.stars}★ · {h.city} · {h.nights} {h.nights === 1 ? "night" : "nights"}</p>
                <p className="text-sm">{h.amenities.join(" · ")}</p>
              </div>
            </div>
          ))}
          {!hotels.length && <p className="text-muted-foreground">Hotels for this tier are confirmed on WhatsApp.</p>}
        </div>
      </section>

      {pkg.addons.length > 0 && (
        <section className={sec}>
          <SectionHeading title="Optional add-ons" sub="Make the trip yours. Tick any you like in the quote form" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{pkg.addons.map((a) => <AddonCard key={a.id} a={a} />)}</div>
        </section>
      )}

      {tier && (
        <section className={sec}>
          <SectionHeading title="Price by age" sub="Per person, for the hotel tier you picked" />
          {pills}
          <div className="overflow-x-auto rounded-2xl border bg-card">
            <table data-testid="price-table" className="w-full text-sm">
              <tbody>
                {AGES.map(({ key, label }) => {
                  const p = tier.prices[key]
                  return (
                    <tr key={key} className="border-b last:border-0">
                      <td className="p-4">{label}</td>
                      <td className="p-4 text-right">
                        {p.price === 0 ? "Free" : <>{p.discountPrice !== null && <s className="mr-2 text-muted-foreground">{rupees(p.price)}</s>}<span className="font-semibold">{rupees(sale(p))}</span></>}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section className={sec}>
        <SectionHeading title="How to pay" sub="Simple, in two parts" />
        <p className="rounded-2xl border bg-card p-5">{pkg.paymentPolicy}</p>
      </section>

      <section id="quote" className={sec}>
        <SectionHeading title="Get a quote" sub="Tell us who is travelling and we'll price it" />
        <PackageQuoteForm pkg={pkg} phone={phone} stars={stars} onStars={setPick} />
      </section>

      <section className={sec}>
        <div className="rounded-2xl bg-primary p-8 text-center text-primary-foreground">
          <h2 className="font-display text-4xl tracking-wide">Ready to book?</h2>
          <p className="mt-2 opacity-90">Message us and we&apos;ll hold your dates.</p>
          <div className="mt-5 flex justify-center">
            <WhatsAppButton variant="solid" label="Chat on WhatsApp" phone={phone} text={`Hi, I'd like to book the ${pkg.title} package.`} />
          </div>
        </div>
      </section>
    </main>
  )
}
