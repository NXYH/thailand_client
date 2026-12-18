"use client"

import { ArrowLeft, Check, MapPin, Plane } from "lucide-react"
import Link from "next/link"
import { useState, ViewTransition } from "react"

import { AddToTrip } from "@/components/add-to-trip"
import { Lightbox } from "@/components/gallery"
import { Itinerary, type Stop } from "@/components/itinerary"
import { Badge, Booked, Chip, MobileBar, PageHeader, Pills, PriceTag, ProductCard, SectionHeading, surface, WhatsAppButton } from "@/components/kit"
import { PackageQuoteForm } from "@/components/package-quote-form"
import { Reveal } from "@/components/reveal"
import { Slideshow } from "@/components/slideshow"
import { Covered, DetailSkeleton, KnowBefore, NotFound, ShowsRail } from "@/components/tours"
import { buttonVariants } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { pkgKey } from "@/lib/cart"
import { cheapestTier, durationLabel, rupees, sale, waNumbers } from "@/lib/quote"
import { contact, packages } from "@/lib/store"
import { AGES, type Addon, type Package } from "@/lib/types"
import { cn } from "@/lib/utils"

const route = (p: Package) => [...new Set(p.days.flatMap((d) => d.places.map((x) => x.name)))]
const dur = (p: Package) => durationLabel(p.days.length, p.nights)
const flight = (p: Package) => (p.flightIncluded ? "Flight included" : "Flight not included")
/** First few places, then a count, so a card never carries a wall of names. */
const shortRoute = (p: Package, n = 4) => {
  const r = route(p)
  return r.slice(0, n).join(" • ") + (r.length > n ? ` +${r.length - n} more` : "")
}

export function PackagesList() {
  const all = packages.use().filter((p) => p.published)
  const themes = [...new Set(all.flatMap((p) => p.themes))]
  const [theme, setTheme] = useState("")
  const shown = theme ? all.filter((p) => p.themes.includes(theme)) : all
  return (
    <main>
      <PageHeader eyebrow="Packages" title="Thailand holidays, ready to go" sub="Stay, transfers and sightseeing sorted. Pick your hotel level and we handle the rest.">
        {themes.length > 1 && <Pills label="Filter by theme" value={theme} onChange={setTheme} options={["", ...themes].map((t) => ({ value: t, label: t || "All" }))} />}
      </PageHeader>
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        {all.length === 0 && <p className="text-muted-foreground">No packages yet. Message us on WhatsApp and we&apos;ll plan one for you.</p>}
        <Reveal key={theme} stagger className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((p) => (
            <ProductCard
              key={p.id} vt={`pkg-${p.id}`} href={`/packages/${p.id}`} images={p.images} badge={p.badge} eyebrow={dur(p)} title={p.title}
              meta={<><span className="line-clamp-2 w-full">{shortRoute(p)}</span><Chip icon={<Plane className="size-3.5" />}>{flight(p)}</Chip>{p.themes.slice(0, 2).map((t) => <Chip key={t}>{t}</Chip>)}</>}
              booked={p.booked} price={<PriceTag from {...cheapestTier(p)} />}
            >
              <AddToTrip id={pkgKey(p.id)} name={p.title} compact />
            </ProductCard>
          ))}
        </Reveal>
      </div>
    </main>
  )
}

function AddonCard({ a }: { a: Addon }) {
  const [open, setOpen] = useState(false)
  const price = a.perPerson ? `from ${rupees(a.adult)} adult · ${a.child ? rupees(a.child) : "free"} child` : `from ${rupees(a.adult)} per booking`
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={surface + " group overflow-hidden text-left transition duration-300 ease-out-expo hover:-translate-y-1 hover:shadow-lift active:scale-[0.985]"}>
        <span className="block overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {a.image && <img src={a.image} alt="" loading="lazy" className="slide-zoom aspect-[4/3] w-full object-cover" />}
        </span>
        <span className="block p-4">
          <span className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">{a.type}</span>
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
            {a.perPerson ? <><li>Child and toddler: {a.child ? `from ${rupees(a.child)}` : "free"}</li><li>Infant: free</li></> : <li>Priced once per booking</li>}
          </ul>
        </DialogContent>
      </Dialog>
    </>
  )
}

const pickable = "transition duration-300 aria-pressed:ring-2 aria-pressed:ring-primary data-on:ring-2 data-on:ring-primary"
const Picked = ({ on }: { on: boolean }) => (on ? <span className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-primary"><Check className="size-4" /> Chosen</span> : null)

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
  const phone = waNumbers(contact.use()).packages
  const [pick, setPick] = useState<3 | 4 | 5 | null>(null)
  const [hotelPick, setHotelPick] = useState<Record<string, string>>({}) // city -> hotel name; empty means any hotel of the tier
  const [zoom, setZoom] = useState<string | null>(null)
  if (!pkg) return ready ? <NotFound what="Package" href="/packages" back="See all packages" /> : <DetailSkeleton />

  const stars = pick && pkg.tiers.some((t) => t.stars === pick) ? pick : (pkg.tiers[0]?.stars ?? 3)
  const tier = pkg.tiers.find((t) => t.stars === stars)
  const hotels = pkg.hotels.filter((h) => h.stars === stars)
  const cities = [...new Set(hotels.map((h) => h.city))]
  // A pick only counts while that hotel is in the chosen tier.
  const picks = Object.fromEntries(cities.flatMap((c) => (hotels.some((h) => h.city === c && h.name === hotelPick[c]) ? [[c, hotelPick[c]!]] : [])))
  // Hero tiles: the first four itinerary photos that are not already a cover photo.
  const spots = pkg.days.flatMap((d) => d.places.flatMap((x) => x.images.map((src) => ({ src, name: x.name })))).filter((s, i, all) => !pkg.images.includes(s.src) && all.findIndex((o) => o.src === s.src) === i).slice(0, 4)
  // One control for the hotel tier, wherever it appears.
  const tierPills = pkg.tiers.length >= 2 && <Pills label="Hotel tier" value={stars} onChange={setPick} options={pkg.tiers.map((t) => ({ value: t.stars, label: `${t.stars}★ hotels` }))} />
  const price = tier && <PriceTag from price={tier.prices.adult.price} discountPrice={tier.prices.adult.discountPrice} />

  return (
    <main className="pb-28 lg:pb-16">
      {/* Full-screen hero: the animated cover photos with the title, plus four photos from the itinerary (a 2x2 block on desktop, a strip on phones, which stops above the bottom bar). */}
      <section className="grid min-h-[430px] grid-rows-[1fr_auto] gap-1 text-white supports-[height:1svh]:min-h-[calc(100svh-4.5rem)] lg:grid-cols-[1fr_34%] lg:grid-rows-1 lg:supports-[height:1svh]:min-h-svh">
        <div className="relative flex items-end overflow-hidden bg-deep">
          <ViewTransition name={`pkg-${pkg.id}`} share="morph" default="none">
            <Slideshow images={pkg.images} alt={pkg.title} zoom eager dots interval={6000} className="absolute inset-0" dotsClassName="top-20 bottom-auto right-4 sm:top-auto sm:right-6 sm:bottom-6" />
          </ViewTransition>
          <div className="absolute inset-0 bg-linear-to-t from-ink/90 via-ink/30 to-ink/40" />
          <div className="relative w-full px-4 pt-28 pb-8 sm:px-6 sm:pb-14 lg:pr-10 lg:pl-[max(1.5rem,calc((100vw-72rem)/2+1.5rem))] [@media(max-height:680px)]:pt-20 [@media(max-height:680px)]:pb-5">
            <Link href="/packages" aria-label="All packages" className="-ml-3 mb-4 grid size-11 place-items-center rounded-full transition-colors hover:bg-white/15"><ArrowLeft className="size-5" /></Link>
            <p className="rise text-sm font-semibold tracking-[0.22em] text-white/85 uppercase">{pkg.days.length} days / {pkg.nights} nights</p>
            <h1 className="rise mt-3 max-w-3xl font-display text-[2.75rem] sm:text-6xl xl:text-7xl" style={{ ["--delay" as string]: "90ms" }}>{pkg.title}</h1>
            <p className="rise mt-4 max-w-xl text-lg text-white/90 sm:text-xl max-lg:[@media(max-height:680px)]:hidden" style={{ ["--delay" as string]: "180ms" }}>{shortRoute(pkg)}</p>
            <div className="rise mt-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 sm:justify-start" style={{ ["--delay" as string]: "270ms" }}>
              {pkg.tiers.length > 0 && (
                <p className="leading-tight">
                  <span className="block text-xs font-semibold tracking-[0.14em] text-white/75 uppercase">Starting from</span>
                  <span className="font-display text-4xl text-sun">{rupees(sale(cheapestTier(pkg)))}</span> <span className="text-sm text-white/75">/ person</span>
                </p>
              )}
              <div className="flex flex-wrap gap-2">{pkg.themes.map((t) => <span key={t} className="rounded-full border border-white/50 bg-white/10 px-3.5 py-1 text-sm font-medium backdrop-blur-md">{t}</span>)}</div>
            </div>
          </div>
        </div>
        {spots.length === 4 && (
          <div className="grid grid-cols-4 gap-1 lg:grid-cols-2 lg:grid-rows-2">
            {spots.map((s) => (
              <button key={s.src} type="button" onClick={() => setZoom(s.src)} aria-label={`Enlarge photo of ${s.name}`} className="group relative h-24 overflow-hidden bg-deep text-left sm:h-36 lg:h-auto">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.src} alt="" className="absolute inset-0 size-full object-cover transition-transform duration-700 ease-out-expo group-hover:scale-105" />
                <span className="absolute inset-0 bg-linear-to-t from-ink/85 via-ink/5 to-ink/35" />
                <span className="absolute inset-x-0 bottom-0 line-clamp-2 p-2 text-[0.6875rem] leading-tight font-semibold sm:p-3 sm:text-sm lg:p-5 lg:text-lg lg:leading-snug">{s.name}</span>
              </button>
            ))}
          </div>
        )}
      </section>
      <Lightbox src={zoom} alt={pkg.title} onClose={() => setZoom(null)} />

      <div className="mx-auto mt-10 grid max-w-6xl gap-x-12 gap-y-10 px-4 sm:px-6 lg:mt-14 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-14">
          <section>
            <div className="mb-5 flex flex-wrap items-center gap-2">
              {pkg.badge && <Badge>{pkg.badge}</Badge>}
              <Chip icon={<Plane className="size-3.5" />}>{flight(pkg)}</Chip>
              <Booked n={pkg.booked} />
            </div>
            <p className="max-w-2xl text-[1.0625rem] leading-relaxed text-foreground/85">{pkg.description}</p>
          </section>

          <section>
            <SectionHeading title="Day by day" sub="What each day looks like, start to finish." />
            <Itinerary stops={toStops(pkg)} />
          </section>

          <section>
            <SectionHeading title="What's covered" sub="Exactly what your price covers." />
            <Covered inc={pkg.inclusions} exc={pkg.exclusions} />
          </section>

          <KnowBefore bring={pkg.bring} advisories={pkg.advisories} />

          <section>
            <SectionHeading title="Where you'll stay" sub="Pick a hotel level, then a hotel in each city, or leave it to us." />
            {tierPills && <div className="mb-5">{tierPills}</div>}
            <div data-testid="hotels" className="space-y-8">
              {cities.map((city) => {
                const inCity = hotels.filter((h) => h.city === city)
                const choose = (name: string) => setHotelPick((m) => ({ ...m, [city]: name }))
                return (
                  <div key={city}>
                    <h3 className="mb-3 text-lg font-semibold">{city} <span className="font-normal text-muted-foreground">· {inCity[0]!.nights} {inCity[0]!.nights === 1 ? "night" : "nights"}</span></h3>
                    <Reveal key={stars} stagger className="grid gap-4 sm:grid-cols-2">
                      <button type="button" aria-pressed={!picks[city]} onClick={() => choose("")} className={cn(surface, pickable, "flex flex-col justify-center gap-1 p-5 text-left")}>
                        <span className="font-semibold">Any {stars}★ hotel, best available</span>
                        <span className="text-sm text-muted-foreground">We book the best {stars}★ hotel free on your dates and confirm it with you.</span>
                        <Picked on={!picks[city]} />
                      </button>
                      {inCity.map((h) => (
                        <div key={h.id} className={cn(surface, pickable, "overflow-hidden")} data-on={picks[city] === h.name || undefined}>
                          <Slideshow images={[h.image, ...(h.images ?? [])].filter(Boolean)} alt={h.name} dots hoverPlay className="aspect-[16/10] bg-muted" />
                          <div className="space-y-1 p-4">
                            <p className="font-semibold">{h.name}</p>
                            <p className="text-sm text-muted-foreground">{h.stars}★ · {h.amenities.join(" · ")}</p>
                            <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${h.name} ${h.city} Thailand`)}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline"><MapPin className="size-4" />View on Google Maps</a>
                            <button type="button" aria-pressed={picks[city] === h.name} onClick={() => choose(h.name)} className={cn(buttonVariants({ variant: picks[city] === h.name ? "default" : "outline", size: "sm" }), "flex w-full")}>
                              {picks[city] === h.name ? <><Check /> Chosen</> : "Choose this hotel"}
                            </button>
                          </div>
                        </div>
                      ))}
                    </Reveal>
                  </div>
                )
              })}
              {hotels.length > 0 ? <p className="text-sm text-muted-foreground">If the hotel you choose is full, we offer a similar {stars}★ hotel in the same city and confirm with you first.</p> : <p className="text-muted-foreground">Hotels for this tier are confirmed on WhatsApp.</p>}
            </div>
          </section>

          {tier && (
            <section>
              <SectionHeading title="Price by age" sub={`Per person, with ${stars}★ hotels.`} />
              <div className={surface + " overflow-hidden"}>
                <table data-testid="price-table" className="w-full">
                  <tbody>
                    {AGES.map(({ key, label }) => {
                      const p = tier.prices[key]
                      return (
                        <tr key={key} className="border-b last:border-0">
                          <td className="p-4 sm:px-6">{label}</td>
                          <td className="p-4 text-right tabular-nums sm:px-6">
                            {p.price === 0 ? <span className="rounded-full bg-sun px-2.5 py-1 text-sm font-semibold text-ink">Free</span> : <>{p.discountPrice !== null && <s className="mr-2 text-sm text-muted-foreground">{rupees(p.price)}</s>}<span className="text-lg font-semibold">{rupees(sale(p))}</span></>}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
                <p className="border-t bg-sand px-4 py-3 text-sm sm:px-6"><b className="font-semibold">How to pay: </b>{pkg.paymentPolicy}</p>
              </div>
            </section>
          )}

          {pkg.addons.length > 0 && (
            <section>
              <SectionHeading title="Optional add-ons" sub="Make the trip yours. Tick any you like in the quote form." />
              <Reveal stagger className="rail">{pkg.addons.map((a) => <AddonCard key={a.id} a={a} />)}</Reveal>
            </section>
          )}

          <ShowsRail />

          <section id="quote" className="scroll-mt-24">
            <SectionHeading title="Get your quote" sub="Tell us who is travelling. You see the total as you go." />
            <PackageQuoteForm pkg={pkg} phone={phone} stars={stars} tierPills={tierPills} hotels={picks} />
          </section>
        </div>

        <aside className="hidden lg:block">
          <div className={surface + " sticky top-24 space-y-5 p-6"}>
            {price}
            {tierPills}
            <a href="#quote" className={buttonVariants({ variant: "sun", size: "lg" }) + " w-full font-semibold"}>Get your quote</a>
            <AddToTrip id={pkgKey(pkg.id)} name={pkg.title} className="w-full" />
            <WhatsAppButton phone={phone} label="Ask a question" className="w-full" text={`Hi, I have a question about the ${pkg.title} package.`} />
            <p className="text-sm text-muted-foreground">{pkg.paymentPolicy}</p>
          </div>
        </aside>
      </div>

      <MobileBar>
        {tier && <PriceTag from price={sale(tier.prices.adult)} discountPrice={null} />}
        <a href="#quote" className={buttonVariants({ variant: "sun", size: "lg" }) + " font-semibold"}><span>Get<span className="max-[359px]:hidden"> your</span> quote</span></a>
      </MobileBar>
    </main>
  )
}
