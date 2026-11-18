"use client"

import { Menu, MessageCircle, Phone, ShoppingCart } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"

import { Wordmark } from "@/components/brand"
import { Footer } from "@/components/footer"
import { TripSheet } from "@/components/trip-sheet"
import { Button } from "@/components/ui/button"
import { Sheet, SheetClose, SheetContent, SheetTitle } from "@/components/ui/sheet"
import { cartTours } from "@/lib/cart"
import { whatsappUrl } from "@/lib/quote"
import { cart, contact, fleet, packages, tours } from "@/lib/store"
import { cn } from "@/lib/utils"

const nav = [["/", "Home"], ["/tours", "Day tours"], ["/packages", "Packages"], ["/fleet", "Fleet"], ["/blog", "Blog"], ["/testimonials", "Testimonials"], ["/about", "About"], ["/contact", "Contact"]]
const big = [["/tours", "Day tours", "/images/phi-phi-1.jpg"], ["/packages", "Packages", "/images/krabi-1.jpg"], ["/fleet", "Fleet", "/images/fleet-fortuner-1.jpg"]]

export function SiteShell({ children }: { children: React.ReactNode }) {
  const c = contact.use()
  const allTours = tours.use()
  const count = cartTours(cart.use(), allTours).length
  const live = (xs: { published: boolean }[]) => xs.filter((x) => x.published).length
  const counts: Record<string, number> = { "/tours": live(allTours), "/packages": live(packages.use()), "/fleet": live(fleet.use()) }
  const path = usePathname()
  const [open, setOpen] = useState(false)
  const [trip, setTrip] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const clear = path === "/" && !scrolled // transparent over the hero

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24)
    on()
    window.addEventListener("scroll", on, { passive: true })
    return () => window.removeEventListener("scroll", on)
  }, [])

  const wa = whatsappUrl(c.whatsapp.packages, "Hi! I'd like help planning a trip to Thailand.")
  const tel = `tel:${c.phone.replace(/[^\d+]/g, "")}`

  return (
    <>
      <title>{`${c.name}: ${c.tagline}`}</title>
      <header className={cn("top-0 z-30 w-full transition-colors duration-300", path === "/" ? "fixed" : "sticky", clear ? "bg-transparent text-white" : "bg-white text-foreground shadow-sm")}>
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="-ml-2 hover:bg-transparent md:hidden" aria-label="Open menu" onClick={() => setOpen(true)}>
              <Menu className="size-6" />
            </Button>
            <Link href="/"><Wordmark light={clear} /></Link>
          </div>
          <nav aria-label="Main" className="hidden items-center gap-4 whitespace-nowrap md:flex lg:gap-6">
            {nav.slice(0, -1).map(([href, label]) => (
              <Link key={href} href={href} aria-current={path === href ? "page" : undefined} className="relative text-sm font-medium after:absolute after:inset-x-0 after:-bottom-1 after:h-0.5 after:origin-left after:scale-x-0 after:bg-current after:transition-transform hover:after:scale-x-100 aria-[current=page]:after:scale-x-100">
                {label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setTrip(true)} aria-label={`My trip, ${count} ${count === 1 ? "tour" : "tours"}`} className="relative grid size-10 place-items-center rounded-full hover:bg-black/5">
              <ShoppingCart className="size-5" />
              {count > 0 && <span className="absolute top-0 right-0 grid size-5 place-items-center rounded-full bg-primary text-xs font-medium text-primary-foreground">{count}</span>}
            </button>
            <Link href="/contact" className={cn("hidden h-9 items-center rounded-lg border px-4 text-sm font-medium transition-colors sm:inline-flex", clear ? "border-white text-white hover:bg-white hover:text-primary" : "border-primary text-primary hover:bg-primary hover:text-white")}>
              Contact
            </Link>
          </div>
        </div>
      </header>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" showCloseButton={false} className="w-[80%] gap-0 p-0 sm:max-w-sm">
          <div className="relative h-44 shrink-0 bg-cover bg-center" style={{ backgroundImage: "linear-gradient(to top,rgb(0 0 0/.7),rgb(0 0 0/.15)),url(/images/hero-phuket.jpg)" }}>
            <SheetClose render={<button aria-label="Close menu" className="absolute top-3 right-3 grid size-9 place-items-center rounded-full bg-white/20 text-2xl text-white" />}>×</SheetClose>
            <SheetTitle className="absolute bottom-4 left-5 font-display text-4xl tracking-wide text-white">
              Where to <em className="text-[#f6e27a] not-italic">next?</em>
            </SheetTitle>
          </div>
          <div className="flex-1 overflow-y-auto px-5 py-4">
            {big.map(([href, label, img]) => (
              <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={path === href ? "page" : undefined} className="flex items-center gap-4 py-2.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img} alt="" className="size-14 rounded-full object-cover ring-1 ring-black/10" />
                <span><span className="block text-lg font-semibold">{label}</span><span className="text-sm text-muted-foreground">{counts[href]} available</span></span>
              </Link>
            ))}
            <p className="mt-4 mb-1 text-xs font-medium tracking-[0.2em] text-primary uppercase">More</p>
            {nav.filter(([h]) => !big.some(([b]) => b === h)).map(([href, label]) => (
              <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={path === href ? "page" : undefined} className="block py-2.5 text-lg aria-[current=page]:font-semibold aria-[current=page]:text-primary">{label}</Link>
            ))}
          </div>
          <div className="flex items-center justify-between gap-3 border-t bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <p className="leading-tight"><span className="block font-semibold">Planning a trip?</span><span className="text-sm text-muted-foreground">We&apos;d love to help</span></p>
            <div className="flex gap-2">
              {c.phone.trim() && <a href={tel} aria-label="Call us" className="grid size-11 place-items-center rounded-full bg-primary/10 text-primary"><Phone className="size-5" /></a>}
              <a href={wa} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp us" className="grid size-11 place-items-center rounded-full bg-[#0f7a40] text-white"><MessageCircle className="size-5" /></a>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      <TripSheet open={trip} onOpenChange={setTrip} />
      {children}
      <Footer />

      {/* Hidden on package detail, where the sticky quote bar sits at the bottom. */}
      {!path.startsWith("/admin") && !path.startsWith("/packages/") && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <a href={wa} target="_blank" rel="noopener noreferrer" className="pointer-events-auto flex items-center gap-3 rounded-full bg-white py-2 pr-2 pl-5 shadow-lg ring-1 ring-black/5">
            <span className="text-sm"><b className="font-semibold">Planning a trip?</b> <span className="text-muted-foreground">We&apos;d love to help</span></span>
            <span className="grid size-10 place-items-center rounded-full bg-[#0f7a40] text-white"><MessageCircle className="size-5" /></span>
          </a>
        </div>
      )}
    </>
  )
}
