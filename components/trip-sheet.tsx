"use client"

import { Luggage, X } from "lucide-react"
import Link from "next/link"

import { useTrip } from "@/components/add-to-trip"
import { TripQuoteForm } from "@/components/trip-quote-form"
import { buttonVariants } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet"
import { carKey, pkgKey, tripCount } from "@/lib/cart"
import { durationLabel, fromPrice, rupees, sale } from "@/lib/quote"
import { cart } from "@/lib/store"

export function TripSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const ids = cart.use()
  const trip = useTrip()
  const rows = [
    ...trip.packages.map((p) => ({ key: pkgKey(p.id), img: p.images[0], title: p.title, kind: `Package · ${durationLabel(p.days.length, p.nights)}`, price: `from ${rupees(fromPrice(p))} / person` })),
    ...trip.tours.map((t) => ({ key: t.id, img: t.images[0], title: t.title, kind: `Day tour · ${t.location}`, price: `${rupees(sale(t))} / person` })),
    ...trip.cars.map((v) => ({ key: carKey(v.id), img: v.images[0], title: v.name, kind: `Private car · ${v.seats} seats`, price: `from ${rupees(v.pricePerDay)} / day` })),
  ]
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full! gap-0 overflow-y-auto sm:max-w-md!">
        <div className="p-5 pb-4">
          <SheetTitle className="font-display text-3xl">My trip</SheetTitle>
          <SheetDescription className="text-base">Add packages, day tours and cars, then send one request.</SheetDescription>
        </div>
        {tripCount(trip) === 0 ? (
          <div className="m-5 mt-0 rounded-3xl bg-sand p-8 text-center">
            <span className="mx-auto grid size-14 place-items-center rounded-full bg-sun text-ink"><Luggage className="size-6" /></span>
            <p className="mt-4 font-display text-2xl">Nothing packed yet</p>
            <p className="mt-1 text-muted-foreground">Tap “Add to trip” on anything you like.</p>
            <div className="mt-5 flex flex-col gap-2">
              <Link href="/packages" onClick={() => onOpenChange(false)} className={buttonVariants()}>Browse packages</Link>
              <Link href="/tours" onClick={() => onOpenChange(false)} className={buttonVariants({ variant: "outline" })}>Browse day tours</Link>
            </div>
          </div>
        ) : (
          <div className="flex flex-1 flex-col gap-6 px-5">
            <ul className="space-y-2">
              {rows.map((r) => (
                <li key={r.key} className="rise flex items-center gap-3 rounded-2xl bg-sand p-2 pr-1">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {r.img ? <img src={r.img} alt="" className="size-16 rounded-xl object-cover" /> : <span className="size-16 rounded-xl bg-secondary" />}
                  <span className="min-w-0 flex-1 leading-snug">
                    <span className="block text-xs font-medium text-primary">{r.kind}</span>
                    <span className="block truncate font-semibold">{r.title}</span>
                    <span className="text-sm text-muted-foreground">{r.price}</span>
                  </span>
                  <button type="button" aria-label={`Remove ${r.title}`} onClick={() => cart.set(ids.filter((i) => i !== r.key))} className="grid size-11 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-background hover:text-destructive active:scale-90"><X className="size-4" /></button>
                </li>
              ))}
            </ul>
            {trip.packages.length > 0 && <p className="-mt-2 text-sm text-muted-foreground">Packages here are estimated for adults and children at the lowest hotel tier. To choose hotels, add-ons or add toddlers and infants, quote the package from its own page.</p>}
            {/* The trip is emptied once its quote is made, so the next visit starts clean. */}
            <TripQuoteForm items={trip} stickyTotal onSent={() => { cart.set([]); onOpenChange(false) }} />
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
