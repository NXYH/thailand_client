"use client"

import { MessageCircle } from "lucide-react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { rupees, sale, whatsappUrl } from "@/lib/quote"
import { cn } from "@/lib/utils"

export function SectionHeading({ eyebrow, title, sub, center }: { eyebrow?: string; title: string; sub?: string; center?: boolean }) {
  return (
    <div className={cn("mb-8", center && "text-center")}>
      {eyebrow && <p className="text-sm font-medium tracking-wide text-primary uppercase">{eyebrow}</p>}
      <h2 className="font-display text-4xl tracking-wide sm:text-5xl">{title}</h2>
      <div className={cn("mt-2 h-1 w-12 rounded-full bg-primary", center && "mx-auto")} />
      {sub && <p className="mt-3 max-w-2xl text-muted-foreground">{sub}</p>}
    </div>
  )
}

export function PriceTag({ from, price, discountPrice, unit = "/ person" }: { from?: boolean; price: number; discountPrice: number | null; unit?: string }) {
  return (
    <p className="leading-tight">
      {from && <span className="block text-xs text-muted-foreground">Starting from</span>}
      <span className="text-xl font-semibold">{rupees(sale({ price, discountPrice }))}</span>
      {discountPrice !== null && <s className="ml-1.5 text-sm text-muted-foreground">{rupees(price)}</s>}
      <span className="ml-1 text-sm text-muted-foreground">{unit}</span>
    </p>
  )
}

export function ProductCard({ href, image, badge, eyebrow, title, meta, price, children }: { href: string; image?: string; badge?: string; eyebrow?: string; title: string; meta?: React.ReactNode; price: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border bg-card transition-all hover:-translate-y-1 hover:shadow-lg">
      <Link href={href} className="relative block aspect-[4/3] overflow-hidden">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt={title} loading="lazy" className="size-full object-cover transition-transform duration-500 group-hover:scale-105" />
        ) : <span className="block size-full bg-primary/10" />}
        {badge && <span className="absolute top-3 left-3 rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground">{badge}</span>}
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-4">
        {eyebrow && <p className="text-xs font-medium tracking-wide text-primary uppercase">{eyebrow}</p>}
        <Link href={href} className="text-lg leading-snug font-semibold hover:underline">{title}</Link>
        {meta && <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">{meta}</div>}
        <div className="mt-auto flex items-end justify-between gap-3 pt-2">{price}{children}</div>
      </div>
    </div>
  )
}

export function WhatsAppButton({ phone, text, label = "Enquire", variant = "outline", onBeforeOpen }: { phone: string; text: string | (() => string | null); label?: string; variant?: "solid" | "outline"; onBeforeOpen?: () => boolean }) {
  const open = () => {
    if (onBeforeOpen?.() === false) return
    const t = typeof text === "function" ? text() : text
    if (t === null) return
    window.open(whatsappUrl(phone, t), "_blank", "noopener,noreferrer")
  }
  return (
    <Button
      type="button"
      variant={variant === "solid" ? "default" : "outline"}
      onClick={open}
      className={
        variant === "solid"
          ? "border-transparent bg-[#128c4a] text-white hover:bg-[#0f7a40]"
          : "border-leaf text-[#0f7a40] hover:bg-leaf/10 hover:text-[#0f7a40]"
      }
    >
      <MessageCircle />
      {label}
    </Button>
  )
}

export function Chip({ icon, children }: { icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-sm">
      {icon}
      {children}
    </span>
  )
}

export function Stub({ name }: { name: string }) {
  return (
    <main className="mx-auto max-w-6xl px-4 py-24 text-center sm:px-6">
      <h1 className="font-display text-5xl">{name}</h1>
      <p className="mt-2 text-muted-foreground">Coming soon.</p>
    </main>
  )
}
