"use client"

import { Mail, MapPin, Phone, Star } from "lucide-react"
import { useState } from "react"

import { PageHeader, SectionHeading, surface, WhatsAppButton } from "@/components/kit"
import { Reveal } from "@/components/reveal"
import { RichHtml } from "@/components/rich-html"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { waNumbers } from "@/lib/quote"
import { contact, testimonials } from "@/lib/store"
import type { Testimonial } from "@/lib/types"

const wrap = "mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16"

export function Faq({ items }: { items: [string, string][] }) {
  return (
    <Accordion className="border-t">
      {items.map(([q, a], i) => (
        <AccordionItem key={q} value={String(i)} className="border-b">
          <AccordionTrigger className="gap-4 py-5 text-left text-lg font-semibold hover:no-underline">{q}</AccordionTrigger>
          <AccordionContent className="max-w-2xl pb-5 text-base text-muted-foreground">{a}</AccordionContent>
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
    <figure className="flex flex-col gap-3 rounded-3xl bg-card p-6 shadow-card ring-1 ring-ink/5">
      <Stars n={t.rating} />
      <blockquote className="text-[1.0625rem] leading-relaxed">“{t.quote}”</blockquote>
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
    ["Plain prices", "Every price is in rupees and says what it covers. GST is shown as its own line, never tucked away."],
    ["One team, start to finish", "The people who plan your trip are the people on the phone when you land."],
    ["Made for Indian families", "Vegetarian and Jain meals, Hindi-speaking help and pickups that suit kids and grandparents."],
  ]
  return (
    <main>
      <PageHeader eyebrow="About us" title="Thailand, planned by people who do it every day." />
      <div className={wrap}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/about-team.webp" alt="Temple hall at Wat Chedi Luang, Chiang Mai" className="mb-12 aspect-[16/9] w-full rounded-3xl object-cover sm:aspect-[21/9]" />
      <p className="max-w-3xl font-display text-2xl leading-snug! font-medium! sm:text-3xl">{c.about}</p>
      <p className="mt-6 max-w-3xl text-lg leading-relaxed text-muted-foreground">
        We are a local travel company. We curate day tours, build seamless holiday packages and run a fleet of private cars, so you deal with one team for the whole trip.
      </p>
      <Reveal stagger className="mt-12 grid gap-5 md:grid-cols-3">
        {points.map(([t, d], i) => (
          <div key={t} className="rounded-3xl bg-sand p-7">
            <span className="font-display text-5xl text-sun [-webkit-text-stroke:1px_var(--ink)]">{i + 1}</span>
            <h3 className="mt-4 font-display text-2xl">{t}</h3>
            <p className="mt-2 text-muted-foreground">{d}</p>
          </div>
        ))}
      </Reveal>
      {c.tatLicence && <p className="mt-8 text-sm text-muted-foreground">TAT licence: {c.tatLicence}</p>}
      </div>
    </main>
  )
}

/** Write once, then pick how to send it. ponytail: no backend yet, so it hands the message to WhatsApp or the mail app; the backend adds a plain "Send". */
function ContactForm({ phone, email }: { phone: string; email: string }) {
  const [name, setName] = useState("")
  const [msg, setMsg] = useState("")
  const [tried, setTried] = useState(false)
  const text = `Hi, I'm ${name.trim()}.\n${msg.trim()}`
  const ok = () => (setTried(true), !!name.trim() && !!msg.trim())
  return (
    <form noValidate onSubmit={(e) => e.preventDefault()} className={surface + " mt-10 grid gap-4 p-5 sm:p-8"}>
      <div>
        <h2 className="font-display text-2xl">Write to us</h2>
        <p className="mt-1 text-muted-foreground">Tell us your dates, who is travelling and what you have in mind.</p>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="c-name">Your name</Label>
        <Input id="c-name" value={name} autoComplete="name" aria-invalid={tried && !name.trim()} onChange={(e) => setName(e.target.value)} />
        {tried && !name.trim() && <p role="alert" className="text-sm text-destructive">Enter your name</p>}
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="c-msg">Your message</Label>
        <Textarea id="c-msg" rows={5} value={msg} aria-invalid={tried && !msg.trim()} placeholder="e.g. 2 adults and 1 child, 6 nights in March, beaches and one day in Bangkok" onChange={(e) => setMsg(e.target.value)} />
        {tried && !msg.trim() && <p role="alert" className="text-sm text-destructive">Write a short message</p>}
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <WhatsAppButton variant="solid" size="lg" label="Send on WhatsApp" phone={phone} text={text} onBeforeOpen={ok} />
        {email.trim() && <Button type="button" variant="outline" size="lg" onClick={() => ok() && (location.href = `mailto:${email}?subject=${encodeURIComponent("Thailand trip enquiry")}&body=${encodeURIComponent(text)}`)}><Mail /> Send by email</Button>}
      </div>
    </form>
  )
}

const contactFaq: [string, string][] = [
  ["How fast do you reply?", "Within a few hours during our opening hours. WhatsApp is the quickest."],
  ["Do I need to pay to enquire?", "No. Enquiries are free, and you pay only when you confirm a booking."],
  ["Can you plan a trip that is not listed?", "Yes! Tell us your dates and who is travelling and we will build it for you."],
]

export function ContactPage() {
  const c = contact.use()
  const wa = waNumbers(c)
  const hi = (what: string) => `Hi, I'd like to ask about ${what} in Thailand.`
  return (
    <main>
      <PageHeader eyebrow="Contact" title="Talk to us" sub={`WhatsApp is quickest. We are here ${c.hours}.`}>
        <p className="mb-3 text-sm font-medium">Message us about</p>
        <div className="flex flex-wrap gap-3">
          <WhatsAppButton variant="solid" size="lg" phone={wa.tours} text={hi("day tours")} label="Day tours" />
          <WhatsAppButton variant="solid" size="lg" phone={wa.packages} text={hi("holiday packages")} label="Packages" />
          <WhatsAppButton variant="solid" size="lg" phone={wa.fleet} text={hi("private cars")} label="Private cars" />
        </div>
      </PageHeader>
      <div className={wrap}>
      <div className="grid gap-5 md:grid-cols-3">
        {[
          [Phone, "Call", c.phone, `tel:${c.phone.replace(/[^\d+]/g, "")}`],
          [Mail, "Email", c.email, `mailto:${c.email}`],
          [MapPin, "Visit", c.address, ""],
        ].map(([Icon, label, value, href]) => {
          const I = Icon as typeof Phone
          const body = <><span className="grid size-12 shrink-0 place-items-center rounded-full bg-sun text-ink"><I className="size-5" /></span><span><b className="block">{label as string}</b><span className="break-words text-muted-foreground">{value as string}</span></span></>
          return href ? <a key={label as string} href={href as string} className={surface + " flex items-center gap-4 p-5 transition duration-300 ease-out-expo hover:-translate-y-1 hover:shadow-lift active:scale-[0.985]"}>{body}</a> : <div key={label as string} className={surface + " flex items-center gap-4 p-5"}>{body}</div>
        })}
      </div>
      <ContactForm phone={wa.packages} email={c.email} />
      <div className="mt-16 grid gap-x-16 lg:grid-cols-[1fr_1.4fr]">
        <SectionHeading title="Quick answers" sub="Before you write to us." />
        <Faq items={contactFaq} />
      </div>
      </div>
    </main>
  )
}

export function ReviewsPage() {
  const c = contact.use()
  const ts = testimonials.use().filter((t) => t.published)
  const rated = c.listings.filter((l) => l.rating !== null)
  return (
    <main>
      <PageHeader eyebrow="Testimonials" title="Families who went with us" sub={ts.length ? `${(ts.reduce((s, t) => s + t.rating, 0) / ts.length).toFixed(1)} / 5 from ${ts.length} traveller${ts.length === 1 ? "" : "s"}, in their own words.` : "What guests say after the trip."} />
      <div className={wrap}>
      {rated.length > 0 && (
        <div className="mb-10 grid grid-cols-2 gap-4 md:grid-cols-4">
          {rated.map((l) => {
            const body = <><b className="flex items-center gap-1.5 font-display text-4xl">{l.rating}<Star className="size-5 fill-amber-500 text-amber-500" /></b><span className="mt-1 block text-sm text-muted-foreground">{l.name}{l.sample && " (Sample)"}</span></>
            return l.url ? <a key={l.name} href={l.url} target="_blank" rel="noopener noreferrer" className="rounded-3xl bg-sand p-5 transition-colors hover:bg-sun/40">{body}</a> : <div key={l.name} className="rounded-3xl bg-sand p-5">{body}</div>
          })}
        </div>
      )}
      {ts.length ? <Reveal stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{ts.map((t) => <TestimonialCard key={t.id} t={t} />)}</Reveal> : <p className="text-muted-foreground">No testimonials yet.</p>}
      </div>
    </main>
  )
}

const titles = { privacy: "Privacy Policy", terms: "Terms of Booking", cancellation: "Cancellation and Refunds" }
const subs = { privacy: "What we collect and why.", terms: "The rules of booking with us.", cancellation: "What happens if plans change." }

export function Policy({ which }: { which: keyof typeof titles }) {
  const c = contact.use()
  return (
    <main>
      <PageHeader eyebrow="Policies" title={titles[which]} sub={subs[which]} />
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14"><div className="max-w-3xl"><RichHtml html={c.policies[which]} /></div></div>
    </main>
  )
}
