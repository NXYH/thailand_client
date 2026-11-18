"use client"

import { X } from "lucide-react"
import Link from "next/link"

import { TourQuoteForm } from "@/components/tour-quote-form"
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet"
import { cartTours } from "@/lib/cart"
import { rupees, sale } from "@/lib/quote"
import { cart, tours } from "@/lib/store"

export function TripSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const ids = cart.use()
  const picked = cartTours(ids, tours.use())
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full gap-0 overflow-y-auto sm:max-w-md">
        <div className="p-5 pb-3">
          <SheetTitle className="font-display text-3xl tracking-wide">My trip</SheetTitle>
          <SheetDescription>Add a few day tours and send one quote request.</SheetDescription>
        </div>
        {picked.length === 0 ? (
          <div className="p-5 text-center">
            <p className="text-muted-foreground">No tours yet.</p>
            <Link href="/tours" onClick={() => onOpenChange(false)} className="mt-2 inline-block font-medium text-primary underline">Browse day tours</Link>
          </div>
        ) : (
          <div className="space-y-5 p-5 pt-0">
            <ul className="divide-y rounded-xl border">
              {picked.map((t) => (
                <li key={t.id} className="flex items-center gap-3 p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={t.images[0]} alt="" className="size-14 rounded-lg object-cover" />
                  <span className="min-w-0 flex-1"><span className="block truncate font-medium">{t.title}</span><span className="text-sm text-muted-foreground">{rupees(sale(t))} / person</span></span>
                  <button type="button" aria-label={`Remove ${t.title}`} onClick={() => cart.set(ids.filter((i) => i !== t.id))} className="grid size-9 place-items-center rounded-full hover:bg-muted"><X className="size-4" /></button>
                </li>
              ))}
            </ul>
            <TourQuoteForm tours={picked} />
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
