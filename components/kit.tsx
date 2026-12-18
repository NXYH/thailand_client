"use client"

import { ArrowRight, ArrowUpRight, Flame, MessageCircle, Minus, Plus } from "lucide-react"
import Link from "next/link"
import { useEffect, useRef, useState, ViewTransition } from "react"

import { Slideshow } from "@/components/slideshow"
import { Button } from "@/components/ui/button"
import { rupees, sale, whatsappUrl } from "@/lib/quote"
import { cn } from "@/lib/utils"

export function SectionHeading({ eyebrow, title, sub, center, light, action }: { eyebrow?: string; title: string; sub?: string; center?: boolean; light?: boolean; action?: { href: string; label: string } }) {
  return (
    <div className={cn("mb-8 flex items-end justify-between gap-6 sm:mb-10", center && "justify-center text-center")}>
      <div>
        {eyebrow && (
          <p className={cn("mb-3 inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] uppercase", light ? "text-sun" : "text-primary")}>
            <span className="h-0.5 w-6 rounded-full bg-sun" />
            {eyebrow}
          </p>
        )}
        <h2 className="font-display text-[2rem] sm:text-[2.75rem]">{title}</h2>
        {sub && <p className={cn("mt-3 max-w-2xl text-base sm:text-lg", light ? "text-white/80" : "text-muted-foreground", center && "mx-auto")}>{sub}</p>}
      </div>
      {action && (
        <Link href={action.href} className={cn("group hidden shrink-0 items-center gap-1.5 pb-1 font-semibold sm:inline-flex", light ? "text-white" : "text-primary")}>
          {action.label}
          <ArrowRight className="size-4 transition-transform duration-300 ease-out-expo group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  )
}

export function PriceTag({ from, price, discountPrice, unit = "/ person", child }: { from?: boolean; price: number; discountPrice: number | null; unit?: string; child?: number | null }) {
  const now = sale({ price, discountPrice })
  return (
    <p className="leading-tight whitespace-nowrap">
      {from && <span className="block text-xs text-muted-foreground">From</span>}
      <span className="font-display text-2xl">{rupees(now)}</span>
      <span className="ml-1 text-sm text-muted-foreground">{unit}</span>
      {discountPrice !== null && price > now && (
        <span className="mt-1 flex items-center gap-1.5 text-xs">
          <s className="text-muted-foreground">{rupees(price)}</s>
          <span className="rounded-full bg-sun px-1.5 py-0.5 font-semibold text-ink">Save {Math.round((1 - now / price) * 100)}%</span>
        </span>
      )}
      {child != null && <span className="mt-1 block text-sm text-muted-foreground">Child <b className="font-semibold text-foreground">{rupees(child)}</b></span>}
    </p>
  )
}

/** "Booked 500+ times". The number is whatever the admin typed. */
export const Booked = ({ n, className }: { n?: string; className?: string }) =>
  n?.trim() ? <span className={cn("inline-flex items-center gap-1.5 text-sm font-medium", className)}><Flame className="size-4 text-[#e8833a]" />Booked {n.trim()} times</span> : null

/** Sun-yellow label. Emoji in admin-entered text are dropped so badges match the type. */
export function Badge({ children, className }: { children: string; className?: string }) {
  return <span className={cn("rounded-full bg-sun px-3 py-1 text-xs font-semibold text-ink", className)}>{children.replace(/\p{Extended_Pictographic}|️/gu, "").trim()}</span>
}

/** The whole card is one link (the title's hit area is stretched over it). `children` are extra actions and sit above it. `vt` names the photo so it morphs into the detail page. */
export function ProductCard({ href, images = [], badge, booked, eyebrow, title, meta, price, children, vt }: { href: string; images?: string[]; badge?: string; booked?: string; eyebrow?: string; title: string; meta?: React.ReactNode; price: React.ReactNode; children?: React.ReactNode; vt?: string }) {
  const media = <Slideshow images={images} alt="" hoverPlay zoom className="size-full transition-transform duration-700 ease-out-expo group-hover:scale-105" />
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-3xl bg-card/75 shadow-card ring-1 ring-ink/5 backdrop-blur-md transition duration-300 dark:ring-white/10 ease-out-expo hover:-translate-y-1 hover:shadow-lift has-[h3>a:active]:scale-[0.985] motion-reduce:transform-none">
      <div className="relative aspect-[4/3] overflow-hidden">
        {vt ? <ViewTransition name={vt} share="morph" default="none">{media}</ViewTransition> : media}
        {badge && <Badge className="absolute top-3 left-3">{badge}</Badge>}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-5">
        {eyebrow && <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">{eyebrow}</p>}
        <h3 className="text-lg leading-snug font-semibold">
          <Link href={href} className="outline-none after:absolute after:inset-0 after:rounded-3xl focus-visible:after:ring-3 focus-visible:after:ring-ring/50">{title}</Link>
        </h3>
        {meta && <div className="flex flex-wrap gap-x-2 gap-y-1.5 text-sm text-muted-foreground">{meta}</div>}
        <Booked n={booked} className="mt-1" />
        <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-4">
          {price}
          {children ? <div className="relative z-10 flex flex-wrap justify-end gap-2">{children}</div> : (
            <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full bg-secondary text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
              <ArrowUpRight className="size-5" />
            </span>
          )}
        </div>
      </div>
    </article>
  )
}

export function WhatsAppButton({ phone, text, label = "Enquire", variant = "outline", size, className, onBeforeOpen }: { phone: string; text: string | (() => string | null); label?: string; variant?: "solid" | "outline"; size?: "default" | "lg"; className?: string; onBeforeOpen?: () => boolean }) {
  const open = () => {
    if (onBeforeOpen?.() === false) return
    const t = typeof text === "function" ? text() : text
    if (t === null) return
    window.open(whatsappUrl(phone, t), "_blank", "noopener,noreferrer")
  }
  return (
    <Button
      type="button"
      size={size}
      variant={variant === "solid" ? "default" : "outline"}
      onClick={open}
      className={cn(variant === "solid" ? "border-transparent bg-[#0f7a40] text-white hover:bg-[#0d6b38]" : "border-leaf text-[#0f7a40] hover:bg-leaf/10 hover:text-[#0f7a40] dark:text-leaf dark:hover:text-leaf", className)}
    >
      <MessageCircle />
      {label}
    </Button>
  )
}

export function Chip({ icon, children }: { icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-[0.8125rem] text-foreground/80">
      {icon}
      {children}
    </span>
  )
}

/** Page title band used at the top of every listing and content page. */
export function PageHeader({ eyebrow, title, sub, children }: { eyebrow?: string; title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <header className="bg-sand">
      <div className="mx-auto max-w-6xl px-4 pt-10 pb-9 sm:px-6 sm:pt-16 sm:pb-14">
        {eyebrow && (
          <p className="rise mb-3 inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-primary uppercase">
            <span className="h-0.5 w-6 rounded-full bg-sun" />
            {eyebrow}
          </p>
        )}
        <h1 className="rise max-w-3xl font-display text-[2.5rem] sm:text-6xl" style={{ ["--delay" as string]: "60ms" }}>{title}</h1>
        {sub && <p className="rise mt-4 max-w-2xl text-lg text-muted-foreground" style={{ ["--delay" as string]: "120ms" }}>{sub}</p>}
        {children && <div className="rise mt-6" style={{ ["--delay" as string]: "180ms" }}>{children}</div>}
      </div>
    </header>
  )
}

/** One-of-many pills. Scrolls sideways on a phone instead of wrapping. */
export function Pills<T extends string | number>({ label, options, value, onChange, className }: { label: string; options: { value: T; label: string }[]; value: T; onChange: (v: T) => void; className?: string }) {
  return (
    <div role="group" aria-label={label} className={cn("-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0", className)}>
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)} className={cn("h-11 shrink-0 rounded-full px-5 text-[0.9375rem] font-medium transition-colors duration-200 active:scale-95", o.value === value ? "bg-ink text-white" : "bg-card text-foreground ring-1 ring-ink/10 hover:ring-ink/30")}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Stepper({ label, value, onChange, min = 0 }: { label: string; value: number; onChange: (n: number) => void; min?: number }) {
  const btn = "grid size-11 place-items-center rounded-full bg-secondary text-primary transition-colors hover:bg-primary hover:text-primary-foreground active:scale-90 disabled:pointer-events-none disabled:opacity-40"
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl bg-card px-4 py-2.5 ring-1 ring-ink/10">
      <span className="font-medium">{label}</span>
      <span className="flex items-center gap-2">
        <button type="button" aria-label={`Fewer ${label}`} disabled={value <= min} onClick={() => onChange(Math.max(min, value - 1))} className={btn}><Minus className="size-4" /></button>
        <output aria-label={`${label} count`} className="w-7 text-center text-lg font-semibold tabular-nums">{value}</output>
        <button type="button" aria-label={`More ${label}`} onClick={() => onChange(value + 1)} className={btn}><Plus className="size-4" /></button>
      </span>
    </div>
  )
}

/** Form state that survives leaving the page and coming back (this tab only), so "Edit details" on a quote finds the form as it was left. */
export function useDraft<T>(key: string, initial: T) {
  const [value, setValue] = useState(initial)
  const loaded = useRef(false)
  useEffect(() => {
    // Read after mount so the server and first client render agree.
    if (!loaded.current) {
      loaded.current = true
      try {
        const saved = sessionStorage.getItem(key)
        // eslint-disable-next-line react-hooks/set-state-in-effect
        if (saved) return setValue({ ...initial, ...JSON.parse(saved) })
      } catch {}
    }
    try { sessionStorage.setItem(key, JSON.stringify(value)) } catch {}
  }, [key, value]) // eslint-disable-line react-hooks/exhaustive-deps
  return [value, setValue] as const
}

/** Phone bottom bar on detail pages. Steps aside while the quote form (#quote) is on screen, so it never covers the form it points to. */
export function MobileBar({ children }: { children: React.ReactNode }) {
  const [atForm, setAtForm] = useState(false)
  useEffect(() => {
    const form = document.getElementById("quote")
    if (!form) return
    const io = new IntersectionObserver(([e]) => setAtForm(e!.isIntersecting), { rootMargin: "0px 0px -25% 0px" })
    io.observe(form)
    return () => io.disconnect()
  }, [])
  return (
    <div className={cn("fixed inset-x-0 bottom-0 z-20 flex items-center justify-between gap-3 border-t bg-background/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur transition-transform duration-300 lg:hidden", atForm && "translate-y-full")} inert={atForm}>
      {children}
    </div>
  )
}

/** Card surface used across the site. */
export const surface = "rounded-3xl bg-card/75 shadow-card ring-1 ring-ink/5 backdrop-blur-md dark:ring-white/10"

export function Stub({ name }: { name: string }) {
  return (
    <main className="mx-auto max-w-6xl px-4 py-24 text-center sm:px-6">
      <h1 className="font-display text-5xl">{name}</h1>
      <p className="mt-2 text-muted-foreground">Coming soon.</p>
    </main>
  )
}
