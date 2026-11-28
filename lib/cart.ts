import type { DayTour, Package, Vehicle } from "./types.ts"

/** Cart ids resolved to published tours, in cart order; ids that were deleted or unpublished drop out. */
export const cartTours = (ids: string[], tours: DayTour[]): DayTour[] =>
  ids.flatMap((id) => tours.find((t) => t.id === id && t.published) ?? [])

// The cart is one list of strings. A bare id is a day tour (so carts saved before packages and cars
// could be added still work); packages and cars carry a prefix.
export const pkgKey = (id: string) => `pkg:${id}`
export const carKey = (id: string) => `car:${id}`

export type TripItems = { tours: DayTour[]; packages: Package[]; cars: Vehicle[] }

const withPrefix = <T extends { id: string; published: boolean }>(ids: string[], prefix: string, all: T[]): T[] =>
  ids.flatMap((id) => (id.startsWith(prefix) ? (all.find((x) => x.id === id.slice(prefix.length) && x.published) ?? []) : []))

export const cartItems = (ids: string[], tours: DayTour[], packages: Package[], cars: Vehicle[]): TripItems => ({
  tours: cartTours(ids, tours),
  packages: withPrefix(ids, "pkg:", packages),
  cars: withPrefix(ids, "car:", cars),
})

export const tripCount = (t: TripItems) => t.tours.length + t.packages.length + t.cars.length
