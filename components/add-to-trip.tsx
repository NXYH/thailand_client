"use client"

import { Check, Plus } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { cartItems, type TripItems } from "@/lib/cart"
import { cart, fleet, packages, tours } from "@/lib/store"
import { cn } from "@/lib/utils"

/** Anything can open the trip sheet; the site shell listens for this. */
export const openTrip = () => window.dispatchEvent(new Event("open-trip"))

/** Everything in the cart, resolved to live products. */
export function useTrip(): TripItems {
  return cartItems(cart.use(), tours.use(), packages.use(), fleet.use())
}

/** `id` is a cart key: a bare tour id, or `pkgKey(id)` / `carKey(id)`. */
export function AddToTrip({ id, name, compact, className }: { id: string; name: string; compact?: boolean; className?: string }) {
  const ids = cart.use()
  const on = ids.includes(id)
  const flip = () => {
    cart.set(on ? ids.filter((i) => i !== id) : [...ids, id])
    if (!on) toast.success(`${name} added to your trip`, { action: { label: "View trip", onClick: openTrip } })
  }
  return (
    <Button type="button" size={compact ? "sm" : "default"} variant={on ? "default" : "outline"} aria-pressed={on} aria-label={compact ? `${on ? "Remove" : "Add"} ${name} ${on ? "from" : "to"} trip` : undefined} onClick={flip} className={cn(!on && "border-primary/30 text-primary hover:bg-primary/5 hover:text-primary", className)}>
      {on ? <Check key="on" className="pop" /> : <Plus />}
      {on ? (compact ? "Added" : "In your trip") : compact ? "Add" : "Add to trip"}
    </Button>
  )
}
