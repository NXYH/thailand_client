"use client"

import { Clock, Mail, MapPin, Phone } from "lucide-react"
import Link from "next/link"

import { Wordmark } from "@/components/brand"
import { Shoreline } from "@/components/shoreline"
import { contact } from "@/lib/store"

const explore = [["/tours", "Day tours"], ["/packages", "Packages"], ["/fleet", "Fleet"], ["/blog", "Blog"], ["/testimonials", "Testimonials"], ["/about", "About"]]
const policies = [["/privacy", "Privacy"], ["/terms", "Terms"], ["/cancellation", "Cancellation"]]

const Social = ({ href, label }: { href: string; label: string }) =>
  href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className="flex h-11 items-center rounded-full border border-white/30 px-5 text-sm font-medium transition-colors hover:bg-sun hover:border-sun hover:text-ink">
      {label}
    </a>
  ) : null

const Head = ({ children }: { children: React.ReactNode }) => <h3 className="mb-4 text-xs font-medium tracking-[0.2em] text-white/85 uppercase">{children}</h3>

const List = ({ title, items }: { title: string; items: string[][] }) => (
  <nav aria-label={title}>
    <Head>{title}</Head>
    <ul className="space-y-1">
      {items.map(([href, label]) => (
        <li key={href}>
          <Link href={href} className="inline-block py-1 text-white/90 transition-colors hover:text-sun">{label}</Link>
        </li>
      ))}
    </ul>
  </nav>
)

export function Footer() {
  const c = contact.use()
  const all: [typeof Clock, string, string, string][] = [
    [MapPin, "Visit us", c.address, ""],
    [Phone, "Call us", c.phone, `tel:${c.phone.replace(/[^\d+]/g, "")}`],
    [Mail, "Email us", c.email, `mailto:${c.email}`],
    [Clock, "Hours", c.hours, ""],
  ]
  const rows = all.filter((r) => r[2].trim()) // hide empty rows
  return (
    <footer className="relative mt-20 print:hidden bg-[#106482] bg-linear-to-b from-[#106482] from-60% to-[#0d5470] text-white sm:mt-32">
      <Shoreline />
      <div className="mx-auto grid max-w-6xl gap-10 px-4 pt-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Wordmark light />
          <p className="mt-3 max-w-sm text-white/90">{c.tagline}</p>
          {c.about && <p className="mt-2 line-clamp-3 max-w-sm text-sm text-white/85">{c.about}</p>}
          {c.tatLicence && <p className="mt-5 inline-block rounded-full bg-sun px-4 py-2 text-sm font-semibold text-ink">TAT licence {c.tatLicence}</p>}
          <div className="mt-5 flex flex-wrap gap-2">
            <Social href={c.socials.instagram} label="Instagram" />
            <Social href={c.socials.facebook} label="Facebook" />
            <Social href={c.socials.youtube} label="YouTube" />
          </div>
        </div>
        <List title="Explore" items={explore} />
        <List title="Policies" items={policies} />
      </div>
      <div className="mx-auto mt-10 max-w-6xl border-t border-white/20 px-4 pt-8 sm:px-6">
        <Head>Get in touch</Head>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {rows.map(([Icon, label, value, href]) => (
            <div key={label} className="flex gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white/15"><Icon className="size-4" /></span>
              <div className="min-w-0">
                <p className="text-xs tracking-widest text-white/85 uppercase">{label}</p>
                {href ? <a href={href} className="break-words hover:underline">{value}</a> : <p>{value}</p>}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-8 overflow-hidden">
        <p aria-hidden className="text-center font-display leading-none whitespace-nowrap text-white/10 select-none" style={{ fontSize: "clamp(3.5rem,17vw,15rem)" }}>
          {c.name.toLowerCase()}
        </p>
      </div>
      <p className="pb-24 text-center text-xs text-white/85">
        © {new Date().getFullYear()} {c.name} · <a href="/images/CREDITS.txt" className="underline">Photo credits</a>
      </p>
    </footer>
  )
}
