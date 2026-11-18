"use client"

import "leaflet/dist/leaflet.css"
import dynamic from "next/dynamic"

import type { Props } from "./itinerary-map-raw"

// Leaflet touches `window` at import time, so the real map lives in a sibling module loaded client-only.
export const ItineraryMap = dynamic<Props>(() => import("./itinerary-map-raw"), {
  ssr: false,
  loading: () => <div className="size-full animate-pulse bg-muted" />,
})
