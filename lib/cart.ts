import type { DayTour } from "./types.ts"

/** Cart ids resolved to published tours, in cart order; ids that were deleted or unpublished drop out. */
export const cartTours = (ids: string[], tours: DayTour[]): DayTour[] =>
  ids.flatMap((id) => tours.find((t) => t.id === id && t.published) ?? [])
