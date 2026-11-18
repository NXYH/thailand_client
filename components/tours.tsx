"use client"

import { Check, Clock, X } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

import { Gallery } from "@/components/gallery"
import { Slideshow } from "@/components/slideshow"
import { Itinerary, type Stop } from "@/components/itinerary"
import { Chip, PriceTag, ProductCard, SectionHeading, WhatsAppButton } from "@/components/kit"
import { TourQuoteForm } from "@/components/tour-quote-form"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { cart, contact, tours } from "@/lib/store"
import type { DayTour } from "@/lib/types"

const route = (t: DayTour) => t.stops.map((s) => s.name).join(" • ")

function AddToTrip({ id, className }: { id: string; className?: string }) {
  const ids = cart.use()
  const on = ids.includes(id)
  return (
    <Button type="button" variant={on ? "default" : "outline"} aria-pressed={on} className={className} onClick={() => cart.set(on ? ids.filter((i) => i !== id) : [...ids, id])}>
      {on ? <><Check /> In trip</> : "Add to trip"}
    </Button>
  )
}

export function TourList() {
  const all = tours.use().filter((t) => t.published)
  const places = [...new Set(all.map((t) => t.location))]
  const [loc, setLoc] = useState("")
  const shown = loc ? all.filter((t) => t.location === loc) : all
  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <SectionHeading eyebrow="Day tours" title="Pick your day out" sub="Full-day and half-day trips with pickup. Add a few and send one quote request." />
      <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Filter by location">
        {["", ...places].map((p) => (
          <button key={p} type="button" aria-pressed={loc === p} onClick={() => setLoc(p)} className={cn("rounded-full border px-4 py-1.5 text-sm transition-colors", loc === p ? "border-primary bg-primary text-primary-foreground" : "hover:border-primary")}>
            {p || "All"}
          </button>
        ))}
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((t) => (
          <ProductCard
            key={t.id}
            href={`/tours/${t.id}`}
            images={t.images}
            badge={t.badge}
            eyebrow={t.location}
            title={t.title}
            meta={<><span className="w-full">{route(t)}</span><Chip icon={<Clock className="size-3.5" />}>{t.duration}</Chip></>}
            price={<PriceTag from price={t.price} discountPrice={t.discountPrice} />}
          >
            <div className="flex flex-col gap-2">
              <Link href={`/tours/${t.id}`} className="inline-flex h-9 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90">View details</Link>
              <AddToTrip id={t.id} className="h-9" />
            </div>
          </ProductCard>
        ))}
      </div>
      {shown.length === 0 && <p className="text-muted-foreground">No tours here yet.</p>}
    </main>
  )
}

const stopsOf = (t: DayTour): Stop[] =>
  t.stops.map((p, i) => ({ label: `STOP ${i + 1}`, title: p.name, place: p, summary: p.description, chips: p.duration ? [{ icon: "clock", text: p.duration }] : undefined }))

const Title = ({ title, sub }: { title: string; sub: string }) => <SectionHeading title={title} sub={sub} />

export function TourDetail({ id }: { id: string }) {
  const list = tours.use()
  const ready = tours.useReady()
  const wa = contact.use().whatsapp.tours
  const t = list.find((x) => x.id === id && x.published)
  if (!t)
    return ready ? (
      <main className="mx-auto max-w-6xl px-4 py-24 text-center sm:px-6">
        <h1 className="font-display text-5xl">Tour not found</h1>
        <Link href="/tours" className="mt-4 inline-block font-medium text-primary underline">Back to day tours</Link>
      </main>
    ) : null

  return (
    <main className="mx-auto max-w-4xl space-y-14 px-4 py-10 sm:px-6">
      <section>
        <Slideshow images={t.images} alt={t.title} zoom dots eager className="mb-3 aspect-[16/9] w-full rounded-2xl" />
        <Gallery images={t.images} alt={t.title} />
        <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            {t.badge && <span className="mb-2 inline-block rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground">{t.badge}</span>}
            <h1 className="font-display text-5xl tracking-wide">{t.title}</h1>
            <p className="mt-1 text-muted-foreground">{route(t)}</p>
            <div className="mt-3 flex flex-wrap gap-2"><Chip icon={<Clock className="size-3.5" />}>{t.duration}</Chip><Chip>{t.timing}</Chip></div>
          </div>
          <div className="flex flex-col items-end gap-2">
            <PriceTag from price={t.price} discountPrice={t.discountPrice} />
            <AddToTrip id={t.id} />
          </div>
        </div>
      </section>

      <section>
        <Title title="The day" sub="What to expect, in a few lines" />
        <p className="whitespace-pre-line text-muted-foreground">{t.description}</p>
      </section>

      {t.stops.length > 0 && (
        <section>
          <Title title="Your route" sub="Where we stop, one by one" />
          <Itinerary stops={stopsOf(t)} />
        </section>
      )}

      <section>
        <Title title="What's covered" sub="Exactly what your price covers" />
        <div className="grid gap-6 sm:grid-cols-2">
          {([["Included", t.inclusions, Check], ["Not included", t.exclusions, X]] as const).map(([h, items, Icon]) => (
            <div key={h} className="rounded-2xl bg-primary/5 p-5">
              <h3 className="mb-3 font-semibold">{h}</h3>
              <ul className="space-y-2 text-sm">{items.map((x, i) => <li key={i} className="flex gap-2"><Icon className="mt-0.5 size-4 shrink-0 text-primary" />{x}</li>)}</ul>
            </div>
          ))}
        </div>
      </section>

      <section>
        <Title title="Get a quote" sub="Tell us the basics and we'll reply on WhatsApp" />
        <TourQuoteForm tours={[t]} />
      </section>

      <section className="rounded-2xl bg-primary p-8 text-center text-primary-foreground">
        <h2 className="font-display text-4xl tracking-wide">Ready to book?</h2>
        <p className="mx-auto mt-2 max-w-md opacity-90">Send us a message and we&apos;ll confirm your date and pickup.</p>
        <div className="mt-5 flex justify-center">
          <WhatsAppButton phone={wa} variant="solid" label="Chat on WhatsApp" text={`Hi! I'd like to book: ${t.title}`} />
        </div>
      </section>
    </main>
  )
}
