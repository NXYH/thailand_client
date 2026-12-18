"use client"

import { ArrowRight, ArrowUpRight, IndianRupee, MapPin, MessageCircle, Salad } from "lucide-react"
import Link from "next/link"

import { BlogCard } from "@/components/blog"
import { Faq, TestimonialCard } from "@/components/content-pages"
import { PriceTag, ProductCard, SectionHeading, WhatsAppButton } from "@/components/kit"
import { Reveal } from "@/components/reveal"
import { Slideshow } from "@/components/slideshow"
import { buttonVariants } from "@/components/ui/button"
import { cheapestTier, durationLabel, waNumbers } from "@/lib/quote"
import { blogs, contact, fleet, packages, testimonials, tours } from "@/lib/store"

const tiles = [
  { href: "/tours", img: "/images/tile-tours.webp", title: "Day tours", sub: "Islands, temples and markets, with hotel pickup." },
  { href: "/packages", img: "/images/tile-packages.webp", title: "Holiday packages", sub: "Hotels, transfers and tours in one price." },
  { href: "/fleet", img: "/images/tile-cars.webp", title: "Private cars", sub: "Your own car and driver for the day." },
]

// Promises the site already makes in its FAQ and About copy, moved up to where people decide.
const trust = [
  [IndianRupee, "Priced in rupees", "What you see is what you pay"],
  [Salad, "Veg and Jain meals", "Arranged on every tour and stay"],
  [MapPin, "Hotel pickup", "On every day tour"],
  [MessageCircle, "Planned on WhatsApp", "One team, start to finish"],
] as const

const hero = [["Phuket", "/images/hero-phuket.webp"], ["Krabi", "/images/hero-krabi-2.webp"], ["Bangkok", "/images/hero-bangkok-2.webp"], ["Pattaya", "/images/hero-pattaya.webp"], ["Chiang Mai", "/images/hero-chiang-mai.webp"]]

const faq: [string, string][] = [
  ["Do I need a visa for Thailand?", "Rules change, so check the latest with the Thai embassy. We can send you a document checklist after you enquire."],
  ["Is vegetarian and Jain food available?", "Yes! Tell us when you enquire and we will arrange it for every tour and hotel."],
  ["Are prices per person?", "Yes, in rupees, and each page says exactly what is included. Children get their own lower price."],
  ["How do I pay?", "Packages need 70% at booking and the rest 15 days before travel. Day tours are paid at booking or on pickup."],
  ["What if the weather spoils a tour?", "We move it to another day or offer a similar tour. If neither works, you get a refund for that tour."],
]

const Section = ({ children, tone }: { children: React.ReactNode; tone?: "sand" | "deep" }) => (
  <section className={tone === "sand" ? "bg-sand" : tone === "deep" ? "bg-deep text-white" : ""}>
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">{children}</div>
  </section>
)

const More = ({ href, children }: { href: string; children: string }) => (
  <Link href={href} className={buttonVariants({ variant: "outline" }) + " mt-6 w-full sm:hidden"}>{children} <ArrowRight /></Link>
)

export function Home() {
  const c = contact.use()
  const pk = packages.use().filter((p) => p.published).slice(0, 3)
  const tr = tours.use().filter((t) => t.published).slice(0, 6)
  const fl = fleet.use().filter((v) => v.published).slice(0, 3)
  const ts = testimonials.use().filter((t) => t.published).slice(0, 3)
  const bl = blogs.use().filter((b) => b.published).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3)
  const why = [
    [c.stats.travellers, "Travellers served", (n: number) => n.toLocaleString("en-IN") + "+"],
    [c.stats.rating, "Average rating", (n: number) => `${n} / 5`],
    [c.stats.years, "Years running", (n: number) => `${n}`],
  ] as const
  const shownWhy = why.filter(([n]) => n) // hides null and 0

  return (
    <main>
      <section className="relative flex min-h-[640px] items-end overflow-hidden bg-deep text-white supports-[height:1svh]:min-h-[92svh]">
        <Slideshow images={hero.map(([, src]) => src)} labels={hero.map(([name]) => name)} alt="Thailand" zoom eager interval={6000} className="absolute inset-0" dotsClassName="top-20 bottom-auto right-4 sm:top-auto sm:right-6 sm:bottom-24" />
        <div className="absolute inset-0 bg-linear-to-t from-ink/90 via-ink/30 to-ink/40" />
        <div className="relative mx-auto w-full max-w-6xl px-4 pt-32 pb-24 sm:px-6 sm:pb-28">
          <p className="rise mb-5 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-sm font-medium backdrop-blur-md">
            <span className="size-2 rounded-full bg-sun" />
            Thailand holidays for Indian travellers
          </p>
          <h1 className="rise max-w-4xl font-display text-[3.25rem] sm:text-7xl lg:text-[5.75rem]" style={{ ["--delay" as string]: "90ms" }}>
            Thailand, <span className="text-sun">sorted</span> for you.
          </h1>
          <p className="rise mt-5 max-w-xl text-lg text-white/90 sm:text-xl" style={{ ["--delay" as string]: "180ms" }}>Day tours, holiday packages and private cars, priced in rupees and planned with you.</p>
          <div className="rise mt-8 flex flex-col gap-3 sm:flex-row" style={{ ["--delay" as string]: "270ms" }}>
            <Link href="/packages" className={buttonVariants({ variant: "sun", size: "lg" }) + " h-14 text-base font-semibold"}>Explore packages <ArrowRight /></Link>
            <Link href="/tours" className={buttonVariants({ variant: "outline", size: "lg" }) + " h-14 border-white/50 bg-white/10 text-base font-semibold text-white backdrop-blur-md hover:bg-white/20 hover:text-white"}>Build a day-tour trip</Link>
          </div>
        </div>
      </section>

      <div className="relative z-10 mx-auto -mt-12 max-w-6xl px-4 sm:px-6">
        <Reveal stagger className="grid grid-cols-2 gap-x-4 gap-y-5 rounded-3xl bg-card p-5 shadow-lift ring-1 ring-ink/5 sm:p-7 lg:grid-cols-4">
          {trust.map(([Icon, title, sub]) => (
            <div key={title} className="flex items-center gap-3 sm:items-start">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-sun/30 text-ink"><Icon className="size-5" /></span>
              <p className="leading-snug"><b className="block font-semibold">{title}</b><span className="hidden text-sm text-muted-foreground sm:block">{sub}</span></p>
            </div>
          ))}
        </Reveal>
      </div>

      <Section>
        <Reveal><SectionHeading eyebrow="Start here" title="How do you want to travel?" sub="Book one thing or let us put the whole trip together." /></Reveal>
        <Reveal stagger className="rail">
          {tiles.map(({ href, img, title, sub }) => (
            <Link key={href} href={href} className="group relative flex aspect-[4/5] items-end overflow-hidden rounded-3xl text-white shadow-card transition duration-300 ease-out-expo active:scale-[0.985] sm:aspect-[3/4] lg:aspect-[4/5]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img} alt="" loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-700 ease-out-expo group-hover:scale-105" />
              <span className="absolute inset-0 bg-linear-to-t from-ink/85 via-ink/10 to-transparent" />
              <span className="relative flex w-full items-end justify-between gap-3 p-6">
                <span><b className="block font-display text-3xl">{title}</b><span className="mt-1.5 block text-white/85">{sub}</span></span>
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-sun text-ink transition-transform duration-300 ease-out-expo group-hover:rotate-45"><ArrowUpRight className="size-5" /></span>
              </span>
            </Link>
          ))}
        </Reveal>
      </Section>

      {pk.length > 0 && <Section tone="sand">
        <Reveal><SectionHeading eyebrow="Packages" title="Holidays, ready to go" sub="Hotels, transfers and sightseeing in one price." action={{ href: "/packages", label: "All packages" }} /></Reveal>
        <Reveal stagger className="rail">
          {pk.map((p) => (
            <ProductCard key={p.id} vt={`pkg-${p.id}`} href={`/packages/${p.id}`} images={p.images} badge={p.badge} booked={p.booked} eyebrow={durationLabel(p.days.length, p.nights)} title={p.title}
              meta={<span>{p.flightIncluded ? "Flight included" : "Flight not included"}</span>}
              price={<PriceTag from {...cheapestTier(p)} />} />
          ))}
        </Reveal>
        <More href="/packages">All packages</More>
      </Section>}

      {tr.length > 0 && <Section>
        <Reveal><SectionHeading eyebrow="Day tours" title="Days out people love" sub="Pick one, or add a few to your trip and send one request." action={{ href: "/tours", label: "All day tours" }} /></Reveal>
        <Reveal stagger className="rail">
          {tr.map((t) => (
            <ProductCard key={t.id} vt={`tour-${t.id}`} href={`/tours/${t.id}`} images={t.images} badge={t.badge} booked={t.booked} eyebrow={t.location} title={t.title} meta={<span>{t.duration}</span>}
              price={<PriceTag from price={t.price} discountPrice={t.discountPrice} />} />
          ))}
        </Reveal>
        <More href="/tours">All day tours</More>
      </Section>}

      {ts.length > 0 && (
        <Section tone="deep">
          <Reveal><SectionHeading light eyebrow="Happy travellers" title="Families who went with us" sub="In their own words, after the trip." action={{ href: "/testimonials", label: "All testimonials" }} /></Reveal>
          {shownWhy.length > 0 && (
            <Reveal stagger className="mb-10 grid grid-cols-3 gap-4 border-y border-white/15 py-6">
              {shownWhy.map(([n, label, fmt]) => (
                <p key={label}><b className="block font-display text-3xl text-sun sm:text-5xl">{fmt(n as number)}</b><span className="text-sm text-white/75 sm:text-base">{label}</span></p>
              ))}
            </Reveal>
          )}
          <Reveal stagger className="rail text-foreground">{ts.map((t) => <TestimonialCard key={t.id} t={t} />)}</Reveal>
          <Link href="/testimonials" className={buttonVariants({ variant: "sun" }) + " mt-6 w-full sm:hidden"}>All testimonials <ArrowRight /></Link>
        </Section>
      )}

      {fl.length > 0 && <Section>
        <Reveal><SectionHeading eyebrow="Fleet" title="Your own car and driver" sub="From sedans for two to coaches for the whole family." action={{ href: "/fleet", label: "See all cars" }} /></Reveal>
        <Reveal stagger className="rail">
          {fl.map((v) => (
            <ProductCard key={v.id} href="/fleet" images={v.images} eyebrow={v.type} title={v.name} meta={<span>{v.seats} seats · {v.bags} bags</span>}
              price={<PriceTag from price={v.pricePerDay} discountPrice={null} unit="/ day" />} />
          ))}
        </Reveal>
        <More href="/fleet">See all cars</More>
      </Section>}

      {bl.length > 0 && (
        <Section tone="sand">
          <Reveal><SectionHeading eyebrow="Travel notes" title="Good to know before you fly" sub="Short, plain reads on visas, food and seasons." action={{ href: "/blog", label: "All posts" }} /></Reveal>
          <Reveal stagger className="rail">{bl.map((b) => <BlogCard key={b.id} b={b} />)}</Reveal>
        </Section>
      )}

      <Section>
        <div className="grid gap-x-16 lg:grid-cols-[1fr_1.4fr]">
          <Reveal><SectionHeading eyebrow="FAQ" title="Quick answers" sub="The things everyone asks first." /></Reveal>
          <Reveal><Faq items={faq} /></Reveal>
        </div>
      </Section>

      <section className="mx-auto max-w-6xl px-4 pb-8 sm:px-6">
        <Reveal className="relative overflow-hidden rounded-[2rem] bg-sun px-6 py-12 text-ink sm:px-14 sm:py-16">
          <span aria-hidden className="absolute -top-24 -right-16 size-72 rounded-full bg-white/35" />
          <div className="relative max-w-2xl">
            <h2 className="font-display text-4xl sm:text-6xl">Tell us your dates. We&apos;ll sort the rest.</h2>
            <p className="mt-4 text-lg text-ink/80">Message us with who is travelling and what you like. You get a plan and a price in rupees, usually within a few hours.</p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <WhatsAppButton variant="solid" size="lg" className="h-14 text-base font-semibold" label="Plan my trip on WhatsApp" phone={waNumbers(c).packages} text="Hi! I'd like help planning a trip to Thailand." />
              <Link href="/contact" className={buttonVariants({ variant: "outline", size: "lg" }) + " h-14 border-ink/25 bg-transparent text-base font-semibold hover:bg-ink/5"}>Other ways to reach us</Link>
            </div>
          </div>
        </Reveal>
      </section>
    </main>
  )
}
