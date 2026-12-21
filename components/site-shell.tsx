"use client"

import { ArrowRight, Luggage, Menu, MessageCircle, Moon, Phone, Sun } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"

import { Wordmark } from "@/components/brand"
import { Footer } from "@/components/footer"
import { TripSheet } from "@/components/trip-sheet"
import { Button, buttonVariants } from "@/components/ui/button"
import { Sheet, SheetClose, SheetContent, SheetTitle } from "@/components/ui/sheet"
import { useTrip } from "@/components/add-to-trip"
import { tripCount } from "@/lib/cart"
import { rupees, tripTotal, waNumbers, whatsappUrl } from "@/lib/quote"
import { blogs, contact, fleet, packages, tours } from "@/lib/store"
import { cn } from "@/lib/utils"

const nav = [["/", "Home"], ["/tours", "Day tours"], ["/packages", "Packages"], ["/fleet", "Fleet"], ["/blog", "Blog"], ["/testimonials", "Testimonials"], ["/about", "About"], ["/contact", "Contact"]]
const big = [["/tours", "Day tours", "/images/tile-tours.webp"], ["/packages", "Packages", "/images/tile-packages.webp"], ["/fleet", "Fleet", "/images/tile-cars.webp"]]

const TITLES: Record<string, string> = { "/tours": "Day tours", "/packages": "Holiday packages", "/fleet": "Airport transfers and private cars", "/blog": "Travel notes", "/testimonials": "Testimonials", "/about": "About us", "/contact": "Contact", "/privacy": "Privacy Policy", "/terms": "Terms of Booking", "/cancellation": "Cancellation and Refunds" }

const flipTheme = () => {
  const dark = document.documentElement.classList.toggle("dark")
  try { localStorage.theme = dark ? "dark" : "light" } catch {}
}

export function SiteShell({ children }: { children: React.ReactNode }) {
  const c = contact.use()
  const allTours = tours.use()
  const allPackages = packages.use()
  const allBlogs = blogs.use()
  const picked = useTrip()
  const count = tripCount(picked)
  const live = (xs: { published: boolean }[]) => xs.filter((x) => x.published).length
  const counts: Record<string, number> = { "/tours": live(allTours), "/packages": live(allPackages), "/fleet": live(fleet.use()) }
  const path = usePathname()
  const [open, setOpen] = useState(false)
  const [trip, setTrip] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const overHero = path === "/" || allPackages.some((p) => p.published && path === `/packages/${p.id}`) || allTours.some((t) => t.published && path === `/tours/${t.id}`) // pages that open on a full-bleed photo
  const clear = overHero && !scrolled // transparent over the hero
  const detail = /^\/(packages|tours|quote)\/./.test(path) // detail pages bring their own bottom bar

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24)
    const show = () => setTrip(true)
    on()
    window.addEventListener("scroll", on, { passive: true })
    window.addEventListener("open-trip", show)
    return () => {
      window.removeEventListener("scroll", on)
      window.removeEventListener("open-trip", show)
    }
  }, [])

  // One <title> for the whole site, so every page and shared link names what it shows.
  const [, kind, slug] = path.split("/")
  const page = TITLES[path] ?? (!slug ? "" : kind === "tours" ? allTours.find((t) => t.id === slug)?.title : kind === "packages" ? allPackages.find((p) => p.id === slug)?.title : kind === "blog" ? allBlogs.find((b) => b.slug === slug)?.title : kind === "quote" ? `Quote ${slug}` : "") ?? ""
  const wa = whatsappUrl(waNumbers(c).packages, "Hi! I'd like help planning a trip to Thailand.")
  const tel = `tel:${c.phone.replace(/[^\d+]/g, "")}`

  return (
    <>
      <title>{page ? `${page} | ${c.name}` : `${c.name}: ${c.tagline}`}</title>
      <header className={cn("top-0 z-30 w-full print:hidden transition-[background-color,box-shadow,color] duration-300", overHero ? "fixed" : "sticky", clear ? "bg-transparent text-white" : "bg-background/85 text-foreground shadow-[0_1px_0_rgb(16_38_58/0.08)] backdrop-blur-md")}>
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="-ml-2 size-11 hover:bg-transparent lg:hidden" aria-label="Open menu" onClick={() => setOpen(true)}>
              <Menu className="size-6" />
            </Button>
            <Link href="/" aria-label={`${c.name} home`}><Wordmark light={clear} /></Link>
          </div>
          <nav aria-label="Main" className="hidden items-center gap-5 whitespace-nowrap lg:flex xl:gap-7">
            {nav.slice(1, -1).map(([href, label]) => (
              <Link key={href} href={href} aria-current={path.startsWith(href) ? "page" : undefined} className="relative text-[0.9375rem] font-medium opacity-85 transition-opacity after:absolute after:inset-x-0 after:-bottom-1.5 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-sun after:transition-transform after:duration-300 after:ease-out-expo hover:opacity-100 hover:after:scale-x-100 aria-[current=page]:opacity-100 aria-[current=page]:after:scale-x-100">
                {label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setTrip(true)} aria-label={`My trip, ${count} ${count === 1 ? "item" : "items"}`} className={cn("relative flex h-11 items-center gap-2 rounded-full px-3 text-[0.9375rem] font-medium transition-colors active:scale-95", clear ? "hover:bg-white/15" : "hover:bg-secondary")}>
              <Luggage className="size-5" />
              <span className="hidden lg:inline">My trip</span>
              {count > 0 && <span key={count} className="pop grid size-5 place-items-center rounded-full bg-sun text-xs font-bold text-ink max-lg:absolute max-lg:top-0.5 max-lg:right-0.5">{count}</span>}
            </button>
            <button type="button" aria-label="Switch between day and dark blue theme" onClick={flipTheme} className={cn("grid size-11 place-items-center rounded-full transition-colors active:scale-95", clear ? "hover:bg-white/15" : "hover:bg-secondary")}>
              <Moon className="size-5 dark:hidden" />
              <Sun className="hidden size-5 dark:block" />
            </button>
            <Link href="/contact" className={cn(buttonVariants({ size: "sm" }), "hidden sm:inline-flex", clear && "bg-white text-[#106482] hover:bg-white/90")}>
              Contact
            </Link>
          </div>
        </div>
      </header>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" showCloseButton={false} className="w-[84%] gap-0 p-0 sm:max-w-sm">
          <div className="relative h-44 shrink-0 bg-cover bg-center" style={{ backgroundImage: "linear-gradient(to top,rgb(11 63 84/.85),rgb(11 63 84/.1)),url(/images/hero-phuket.webp)" }}>
            <SheetClose render={<button aria-label="Close menu" className="absolute top-3 right-3 grid size-11 place-items-center rounded-full bg-white/20 text-2xl text-white backdrop-blur-sm" />}>×</SheetClose>
            <SheetTitle className="absolute bottom-4 left-5 font-display text-4xl text-white">
              Where to <em className="text-sun not-italic">next?</em>
            </SheetTitle>
          </div>
          <div className="flex-1 overflow-y-auto px-5 py-4">
            {big.map(([href, label, img]) => (
              <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={path === href ? "page" : undefined} className="flex items-center gap-4 rounded-2xl py-2.5 active:bg-secondary">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img} alt="" className="size-14 rounded-2xl object-cover" />
                <span className="flex-1"><span className="block text-lg font-semibold">{label}</span><span className="text-sm text-muted-foreground">{counts[href]} available</span></span>
                <ArrowRight className="size-5 text-primary" />
              </Link>
            ))}
            <p className="mt-5 mb-1 text-xs font-semibold tracking-[0.18em] text-primary uppercase">More</p>
            {nav.filter(([h]) => !big.some(([b]) => b === h)).map(([href, label]) => (
              <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={path === href ? "page" : undefined} className="block py-3 text-lg aria-[current=page]:font-semibold aria-[current=page]:text-primary">{label}</Link>
            ))}
          </div>
          <div className="flex items-center justify-between gap-3 border-t bg-background p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <p className="leading-tight"><span className="block font-semibold">Planning a trip?</span><span className="text-sm text-muted-foreground">We&apos;d love to help</span></p>
            <div className="flex gap-2">
              {c.phone.trim() && <a href={tel} aria-label="Call us" className="grid size-12 place-items-center rounded-full bg-secondary text-primary"><Phone className="size-5" /></a>}
              <a href={wa} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp us" className="grid size-12 place-items-center rounded-full bg-[#0f7a40] text-white"><MessageCircle className="size-5" /></a>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      <TripSheet open={trip} onOpenChange={setTrip} />
      {children}
      <Footer />

      {/* One bottom dock: the trip when it has something in it, otherwise a small WhatsApp button. */}
      {!detail && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex justify-end print:hidden px-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6">
          {count > 0 ? (
            <button type="button" onClick={() => setTrip(true)} className="rise pointer-events-auto mx-auto flex w-full max-w-md items-center gap-3 rounded-full bg-ink py-2 pr-2 pl-5 text-left text-white shadow-lift transition-transform active:scale-[0.98]">
              <Luggage className="size-5 shrink-0 text-sun" />
              <span className="min-w-0 flex-1 leading-tight">
                <b className="block font-semibold">My trip · {count} {count === 1 ? "item" : "items"}</b>
                <span className="text-sm text-white/70">from {rupees(tripTotal(picked, 1, 0))} for one adult</span>
              </span>
              <span className="flex h-11 items-center gap-1.5 rounded-full bg-sun px-4 font-semibold text-ink">Review <ArrowRight className="size-4" /></span>
            </button>
          ) : (
            <a href={wa} target="_blank" rel="noopener noreferrer" aria-label="Chat with us on WhatsApp" className="rise group pointer-events-auto flex h-14 items-center gap-2 rounded-full bg-[#0f7a40] px-4 font-semibold text-white shadow-lift transition-transform hover:-translate-y-0.5 active:scale-95">
              <MessageCircle className="size-6" />
              <span className="hidden pr-1 sm:inline">Chat with us</span>
            </a>
          )}
        </div>
      )}
    </>
  )
}
