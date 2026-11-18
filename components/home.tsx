"use client"

import { ArrowRight, Car, Compass, Map } from "lucide-react"
import Link from "next/link"

import { BlogCard } from "@/components/blog"
import { Faq, TestimonialCard } from "@/components/content-pages"
import { PriceTag, ProductCard, SectionHeading } from "@/components/kit"
import { Reveal } from "@/components/reveal"
import { Slideshow } from "@/components/slideshow"
import { buttonVariants } from "@/components/ui/button"
import { cheapestTier, durationLabel, rupees } from "@/lib/quote"
import { blogs, contact, fleet, packages, testimonials, tours } from "@/lib/store"

const tiles = [
  { href: "/tours", icon: Compass, title: "Day tours", sub: "Islands, temples and markets, picked up from your hotel." },
  { href: "/packages", icon: Map, title: "Packages", sub: "Hotels, transfers and tours in one price." },
  { href: "/fleet", icon: Car, title: "Private cars", sub: "A car and driver for the whole day." },
]

const hero = [["Phuket", "/images/hero-phuket.jpg"], ["Krabi", "/images/hero-krabi.jpg"], ["Bangkok", "/images/hero-bangkok.jpg"], ["Pattaya", "/images/hero-pattaya.jpg"], ["Chiang Mai", "/images/hero-chiang-mai.jpg"]]

const faq: [string, string][] = [
  ["Do I need a visa for Thailand?", "Rules change, so check the latest with the Thai embassy. We can send you a document checklist after you enquire."],
  ["Is vegetarian and Jain food available?", "Yes! Tell us when you enquire and we will arrange it for every tour and hotel."],
  ["Are prices per person?", "Yes, in rupees, and each page says exactly what is included. Children get their own lower price."],
  ["How do I pay?", "Packages need 70% at booking and the rest 15 days before travel. Day tours are paid at booking or on pickup."],
  ["What if the weather spoils a tour?", "We move it to another day or offer a similar tour. If neither works, you get a refund for that tour."],
]

const Section = ({ children, tint }: { children: React.ReactNode; tint?: boolean }) => (
  <section className={tint ? "bg-primary/5" : ""}>
    <Reveal className="mx-auto max-w-6xl px-4 py-14 sm:px-6">{children}</Reveal>
  </section>
)

export function Home() {
  const c = contact.use()
  const pk = packages.use().filter((p) => p.published).slice(0, 3)
  const tr = tours.use().filter((t) => t.published).slice(0, 6)
  const fl = fleet.use().filter((v) => v.published).slice(0, 3)
  const ts = testimonials.use().filter((t) => t.published).slice(0, 6)
  const bl = blogs.use().filter((b) => b.published).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3)
  const why = [
    [c.stats.travellers, "Travellers served", (n: number) => n.toLocaleString("en-IN") + "+"],
    [c.stats.rating, "Average rating", (n: number) => `${n} / 5`],
    [c.stats.years, "Years running", (n: number) => `${n}`],
  ] as const
  const shownWhy = why.filter(([n]) => n) // hides null and 0

  return (
    <main>
      <section className="relative flex min-h-[640px] items-end overflow-hidden text-white sm:min-h-[720px]">
        <Slideshow images={hero.map(([, src]) => src)} labels={hero.map(([name]) => name)} alt="Thailand" zoom eager interval={5500} className="absolute inset-0" dotsClassName="top-20 bottom-auto right-4 sm:right-6" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/15 to-black/45" />
        <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-white to-transparent" />
        <div className="relative mx-auto w-full max-w-6xl px-4 pt-28 pb-10 sm:px-6">
          <div className="relative">
            <div className="absolute -inset-x-8 -inset-y-6 rounded-[3rem] bg-black/55 blur-2xl" aria-hidden />
            <h1 className="relative max-w-4xl font-display text-6xl leading-none tracking-wide drop-shadow-md sm:text-8xl">Thailand, sorted for you</h1>
            <p className="relative mt-3 max-w-xl text-lg font-medium drop-shadow-lg">Day tours, holiday packages and private cars, priced in rupees</p>
          </div>
          <div className="mt-8 grid gap-3 md:grid-cols-3">
            {tiles.map(({ href, icon: Icon, title, sub }) => (
              <Link key={href} href={href} className="group flex items-center gap-4 rounded-2xl border bg-white p-4 text-foreground shadow-lg transition-all hover:-translate-y-1">
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground"><Icon className="size-6" /></span>
                <span className="flex-1"><b className="block text-lg">{title}</b><span className="text-sm text-muted-foreground">{sub}</span></span>
                <ArrowRight className="size-5 text-primary transition-transform group-hover:translate-x-1" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {pk.length > 0 && <Section>
        <SectionHeading eyebrow="Packages" title="Featured Packages" sub="Hotels, transfers and tours, sorted in one price." />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {pk.map((p) => (
            <ProductCard key={p.id} href={`/packages/${p.id}`} images={p.images} badge={p.badge} eyebrow={durationLabel(p.days.length, p.nights)} title={p.title}
              meta={<span>{p.flightIncluded ? "Flight included" : "Flight not included"}</span>}
              price={<PriceTag from {...cheapestTier(p)} />}>
              <Link href={`/packages/${p.id}`} className={buttonVariants({ size: "sm" })}>View details</Link>
            </ProductCard>
          ))}
        </div>
      </Section>}

      {tr.length > 0 && <Section tint>
        <SectionHeading eyebrow="Day tours" title="Popular Day Tours" sub="Pick one day or stack a few." />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {tr.map((t) => (
            <ProductCard key={t.id} href={`/tours/${t.id}`} images={t.images} badge={t.badge} eyebrow={t.location} title={t.title} meta={<span>{t.duration}</span>}
              price={<PriceTag from price={t.price} discountPrice={t.discountPrice} />}>
              <Link href={`/tours/${t.id}`} className={buttonVariants({ size: "sm" })}>View details</Link>
            </ProductCard>
          ))}
        </div>
      </Section>}

      {fl.length > 0 && <Section>
        <SectionHeading eyebrow="Fleet" title="Private Cars" sub="Your own car and driver, from sedans to coaches." />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {fl.map((v) => (
            <ProductCard key={v.id} href="/fleet" images={v.images} eyebrow={v.type} title={v.name} meta={<span>{v.seats} seats · {v.bags} bags</span>}
              price={<p className="leading-tight"><span className="block text-xs text-muted-foreground">Starting from</span><span className="text-xl font-semibold">{rupees(v.pricePerDay)}</span><span className="ml-1 text-sm text-muted-foreground">/ day</span></p>} />
          ))}
        </div>
        <Link href="/fleet" className={buttonVariants({ variant: "outline" }) + " mt-8"}>See all cars</Link>
      </Section>}

      {shownWhy.length > 0 && (
        <Section tint>
          <SectionHeading eyebrow="Why us" title="Why Choose Us" sub="Numbers from real trips." center />
          <div className="mx-auto grid max-w-4xl gap-5 sm:grid-cols-3">
            {shownWhy.map(([n, label, fmt]) => (
              <div key={label} className="rounded-2xl border bg-white p-6 text-center">
                <b className="font-display text-5xl text-primary">{fmt(n as number)}</b>
                <p className="text-muted-foreground">{label}</p>
              </div>
            ))}
          </div>
        </Section>
      )}

      {ts.length > 0 && (
        <Section>
          <SectionHeading eyebrow="Testimonials" title="Happy Travellers" sub="What guests say after the trip." />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{ts.map((t) => <TestimonialCard key={t.id} t={t} />)}</div>
          <Link href="/testimonials" className={buttonVariants({ variant: "outline" }) + " mt-8"}>All testimonials</Link>
        </Section>
      )}

      {bl.length > 0 && (
        <Section tint>
          <SectionHeading eyebrow="Blog" title="Travel Notes" sub="Short reads before you fly." />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{bl.map((b) => <BlogCard key={b.id} b={b} />)}</div>
        </Section>
      )}

      <Section>
        <SectionHeading eyebrow="FAQ" title="Quick Answers" sub="The things everyone asks first." />
        <div className="max-w-3xl"><Faq items={faq} /></div>
      </Section>
    </main>
  )
}
