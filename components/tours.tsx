"use client"

import { Check, Clock, X } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

import { AddToTrip } from "@/components/add-to-trip"
import { Mosaic } from "@/components/gallery"
import { Itinerary, type Stop } from "@/components/itinerary"
import { Badge, Chip, PageHeader, Pills, PriceTag, ProductCard, SectionHeading, surface, WhatsAppButton } from "@/components/kit"
import { Reveal } from "@/components/reveal"
import { TripQuoteForm } from "@/components/trip-quote-form"
import { buttonVariants } from "@/components/ui/button"
import { contact, tours } from "@/lib/store"
import type { DayTour } from "@/lib/types"

const route = (t: DayTour) => t.stops.map((s) => s.name).join(" • ")

export function TourList() {
  const all = tours.use().filter((t) => t.published)
  const places = [...new Set(all.map((t) => t.location))]
  const [loc, setLoc] = useState("")
  const shown = loc ? all.filter((t) => t.location === loc) : all
  return (
    <main>
      <PageHeader eyebrow="Day tours" title="Pick your days out" sub="Full-day and half-day trips with hotel pickup. Add a few to your trip and send one request.">
        <Pills label="Filter by location" value={loc} onChange={setLoc} options={["", ...places].map((p) => ({ value: p, label: p ? `${p} (${all.filter((t) => t.location === p).length})` : `All (${all.length})` }))} />
      </PageHeader>
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <Reveal key={loc} stagger className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((t) => (
            <ProductCard
              key={t.id} vt={`tour-${t.id}`} href={`/tours/${t.id}`} images={t.images} badge={t.badge} eyebrow={t.location} title={t.title}
              meta={<><span className="line-clamp-1 w-full">{route(t)}</span><Chip icon={<Clock className="size-3.5" />}>{t.duration}</Chip></>}
              price={<PriceTag from price={t.price} discountPrice={t.discountPrice} />}
            >
              <AddToTrip id={t.id} name={t.title} compact />
            </ProductCard>
          ))}
        </Reveal>
        {shown.length === 0 && <p className="text-muted-foreground">No tours here yet.</p>}
      </div>
    </main>
  )
}

const stopsOf = (t: DayTour): Stop[] =>
  t.stops.map((p, i) => ({ label: `STOP ${i + 1}`, title: p.name, place: p, summary: p.description, chips: p.duration ? [{ icon: "clock", text: p.duration }] : undefined }))

/** Shown while the store loads, in place of a blank page. */
export function DetailSkeleton() {
  return (
    <main className="mx-auto max-w-6xl animate-pulse px-4 py-6 sm:px-6 sm:py-10" aria-busy aria-label="Loading">
      <div className="aspect-[4/3] rounded-3xl bg-secondary sm:aspect-auto sm:h-[26rem]" />
      <div className="mt-8 h-4 w-28 rounded-full bg-secondary" />
      <div className="mt-4 h-12 w-2/3 rounded-2xl bg-secondary" />
      <div className="mt-4 h-4 w-full max-w-xl rounded-full bg-secondary" />
    </main>
  )
}

export const NotFound = ({ what, href, back }: { what: string; href: string; back: string }) => (
  <main className="mx-auto max-w-6xl px-4 py-28 text-center sm:px-6">
    <h1 className="font-display text-5xl">{what} not found</h1>
    <p className="mt-3 text-muted-foreground">It may have been renamed or taken down.</p>
    <Link href={href} className={buttonVariants() + " mt-6"}>{back}</Link>
  </main>
)

/** Included / not included, side by side. */
export function Covered({ inc, exc }: { inc: string[]; exc: string[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {([["Included", inc, true], ["Not included", exc, false]] as const).map(([h, items, ok]) => (
        <div key={h} className={ok ? "rounded-3xl bg-sand p-6" : "rounded-3xl bg-secondary/60 p-6"}>
          <h3 className="mb-4 text-lg font-semibold">{h}</h3>
          <ul className="space-y-3">
            {items.map((x, i) => (
              <li key={i} className="flex gap-3">
                <span className={ok ? "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-primary text-white" : "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-ink/10 text-muted-foreground"}>{ok ? <Check className="size-3" /> : <X className="size-3" />}</span>
                {x}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

export function TourDetail({ id }: { id: string }) {
  const list = tours.use()
  const ready = tours.useReady()
  const wa = contact.use().whatsapp.tours
  const t = list.find((x) => x.id === id && x.published)
  if (!t) return ready ? <NotFound what="Tour" href="/tours" back="Back to day tours" /> : <DetailSkeleton />

  return (
    <main className="mx-auto max-w-6xl px-4 pt-4 pb-28 sm:px-6 sm:pt-8 lg:pb-16">
      <Mosaic images={t.images} alt={t.title} vt={`tour-${t.id}`} />
      <div className="mt-8 grid gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-14">
          <section>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              {t.badge && <Badge>{t.badge}</Badge>}
              <span className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">{t.location} · Day tour</span>
            </div>
            <h1 className="rise font-display text-[2.5rem] sm:text-6xl">{t.title}</h1>
            <p className="mt-3 text-lg text-muted-foreground">{route(t)}</p>
            <div className="mt-4 flex flex-wrap gap-2"><Chip icon={<Clock className="size-3.5" />}>{t.duration}</Chip><Chip>{t.timing}</Chip></div>
            <p className="mt-6 max-w-2xl text-[1.0625rem] leading-relaxed whitespace-pre-line text-foreground/85">{t.description}</p>
          </section>

          {t.stops.length > 0 && (
            <section>
              <SectionHeading title="Your route" sub="Where we stop, one by one." />
              <Itinerary stops={stopsOf(t)} />
            </section>
          )}

          <section>
            <SectionHeading title="What's covered" sub="Exactly what your price covers." />
            <Covered inc={t.inclusions} exc={t.exclusions} />
          </section>

          <section id="quote" className={surface + " p-5 sm:p-8"}>
            <SectionHeading title="Book just this tour" sub="Tell us the basics and we'll confirm on WhatsApp." />
            <TripQuoteForm items={{ tours: [t], packages: [], cars: [] }} />
          </section>
        </div>

        <aside className="hidden lg:block">
          <div className={surface + " sticky top-24 space-y-5 p-6"}>
            <PriceTag from price={t.price} discountPrice={t.discountPrice} />
            <AddToTrip id={t.id} name={t.title} className="w-full" />
            <a href="#quote" className={buttonVariants({ variant: "sun" }) + " w-full font-semibold"}>Book just this tour</a>
            <WhatsAppButton phone={wa} label="Ask a question" className="w-full" text={`Hi! I have a question about: ${t.title}`} />
            <p className="text-sm text-muted-foreground">Hotel pickup included. Pay at booking or on pickup.</p>
          </div>
        </aside>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 flex items-center justify-between gap-3 border-t bg-white/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
        <PriceTag from price={t.price} discountPrice={null} />
        <AddToTrip id={t.id} name={t.title} />
      </div>
    </main>
  )
}
