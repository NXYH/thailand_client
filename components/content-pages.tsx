"use client"

import { Mail, MapPin, Phone, Star } from "lucide-react"

import { SectionHeading, WhatsAppButton } from "@/components/kit"
import { RichHtml } from "@/components/rich-html"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { contact, testimonials } from "@/lib/store"
import type { Testimonial } from "@/lib/types"

const wrap = "mx-auto max-w-6xl px-4 py-12 sm:px-6"

export function Faq({ items }: { items: [string, string][] }) {
  return (
    <Accordion className="space-y-3">
      {items.map(([q, a], i) => (
        <AccordionItem key={q} value={String(i)} className="rounded-xl border px-4">
          <AccordionTrigger className="gap-3 text-left text-base font-medium">
            <span className="flex items-center gap-3">
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary text-xs text-primary-foreground">{i + 1}</span>
              {q}
            </span>
          </AccordionTrigger>
          <AccordionContent className="pl-10 text-muted-foreground">{a}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}

export function Stars({ n }: { n: number }) {
  return (
    <span className="inline-flex text-amber-500" aria-label={`${n} out of 5`}>
      {Array.from({ length: 5 }, (_, i) => <Star key={i} className={i < n ? "size-4 fill-current" : "size-4 text-muted-foreground/40"} />)}
    </span>
  )
}

export function TestimonialCard({ t }: { t: Testimonial }) {
  return (
    <figure className="flex flex-col gap-3 rounded-2xl border bg-primary/5 p-5">
      <Stars n={t.rating} />
      <blockquote className="text-sm leading-relaxed">“{t.quote}”</blockquote>
      <figcaption className="mt-auto flex items-center gap-3 pt-2">
        {t.photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={t.photo} alt={t.name} className="size-10 rounded-full object-cover" />
        ) : (
          <span className="grid size-10 place-items-center rounded-full bg-primary text-sm font-medium text-primary-foreground">{t.name[0]}</span>
        )}
        <span className="text-sm"><b className="block">{t.name}</b><span className="text-muted-foreground">{t.city} · {t.product}</span></span>
      </figcaption>
    </figure>
  )
}

export function AboutPage() {
  const c = contact.use()
  const points = [
    ["Plain prices", "Every price is in rupees and says what it covers. GST and TCS are shown, never tucked away."],
    ["One team, start to finish", "The people who plan your trip are the people on the phone when you land."],
    ["Made for Indian families", "Vegetarian and Jain meals, Hindi-speaking help and pickups that suit kids and grandparents."],
  ]
  return (
    <main className={wrap}>
      <SectionHeading eyebrow="About us" title={`About ${c.name}`} sub="Thailand, planned by people who do it every day." />
      <p className="max-w-3xl text-lg leading-relaxed">{c.about}</p>
      <p className="mt-4 max-w-3xl leading-relaxed text-muted-foreground">
        We are a local travel company. We curate day tours, build seamless holiday packages and run a fleet of private cars, so you deal with one team for the whole trip.
      </p>
      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {points.map(([t, d]) => (
          <div key={t} className="rounded-2xl border bg-primary/5 p-6">
            <h3 className="text-lg font-semibold">{t}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{d}</p>
          </div>
        ))}
      </div>
      {c.tatLicence && <p className="mt-8 text-sm text-muted-foreground">TAT licence: {c.tatLicence}</p>}
    </main>
  )
}

const contactFaq: [string, string][] = [
  ["How fast do you reply?", "Within a few hours during our opening hours. WhatsApp is the quickest."],
  ["Do I need to pay to enquire?", "No. Enquiries are free, and you pay only when you confirm a booking."],
  ["Can you plan a trip that is not listed?", "Yes! Tell us your dates and who is travelling and we will build it for you."],
]

export function ContactPage() {
  const c = contact.use()
  const hi = (what: string) => `Hi, I'd like to ask about ${what} in Thailand.`
  return (
    <main className={wrap}>
      <SectionHeading eyebrow="Contact" title="Talk To Us" sub={`We are here ${c.hours}.`} />
      <div className="flex flex-wrap gap-3">
        <WhatsAppButton variant="solid" phone={c.whatsapp.tours} text={hi("day tours")} label="Day tours" />
        <WhatsAppButton variant="solid" phone={c.whatsapp.packages} text={hi("holiday packages")} label="Packages" />
        <WhatsAppButton variant="solid" phone={c.whatsapp.fleet} text={hi("private cars")} label="Fleet" />
      </div>
      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {[
          [Phone, "Call", c.phone, `tel:${c.phone.replace(/[^\d+]/g, "")}`],
          [Mail, "Email", c.email, `mailto:${c.email}`],
          [MapPin, "Visit", c.address, ""],
        ].map(([Icon, label, value, href]) => {
          const I = Icon as typeof Phone
          const body = <><span className="grid size-10 place-items-center rounded-full bg-primary text-primary-foreground"><I className="size-5" /></span><span><b className="block">{label as string}</b><span className="break-words text-muted-foreground">{value as string}</span></span></>
          return href ? <a key={label as string} href={href as string} className="flex items-center gap-3 rounded-2xl border bg-primary/5 p-5 hover:bg-primary/10">{body}</a> : <div key={label as string} className="flex items-center gap-3 rounded-2xl border bg-primary/5 p-5">{body}</div>
        })}
      </div>
      <div className="mt-14">
        <SectionHeading title="Quick Answers" sub="Before you write to us." />
        <Faq items={contactFaq} />
      </div>
    </main>
  )
}

export function ReviewsPage() {
  const c = contact.use()
  const ts = testimonials.use().filter((t) => t.published)
  const rated = c.listings.filter((l) => l.rating !== null)
  return (
    <main className={wrap}>
      <SectionHeading title="Testimonials" sub={ts.length ? `${(ts.reduce((s, t) => s + t.rating, 0) / ts.length).toFixed(1)} / 5 from ${ts.length} traveller${ts.length === 1 ? "" : "s"}, in their own words.` : "What guests say after the trip."} />
      {rated.length > 0 && (
        <div className="mb-10 grid grid-cols-2 gap-4 md:grid-cols-4">
          {rated.map((l) => {
            const body = <><b className="font-display text-4xl">{l.rating}</b><span className="block text-sm text-muted-foreground">{l.name}{l.sample && " (Sample)"}</span></>
            return l.url ? <a key={l.name} href={l.url} target="_blank" rel="noopener noreferrer" className="rounded-2xl border bg-primary/5 p-4 text-center hover:bg-primary/10">{body}</a> : <div key={l.name} className="rounded-2xl border bg-primary/5 p-4 text-center">{body}</div>
          })}
        </div>
      )}
      {ts.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{ts.map((t) => <TestimonialCard key={t.id} t={t} />)}</div> : <p className="text-muted-foreground">No testimonials yet.</p>}
    </main>
  )
}

const titles = { privacy: "Privacy Policy", terms: "Terms of Booking", cancellation: "Cancellation and Refunds" }
const subs = { privacy: "What we collect and why.", terms: "The rules of booking with us.", cancellation: "What happens if plans change." }

export function Policy({ which }: { which: keyof typeof titles }) {
  const c = contact.use()
  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <SectionHeading title={titles[which]} sub={subs[which]} />
      <RichHtml html={c.policies[which]} />
    </main>
  )
}
