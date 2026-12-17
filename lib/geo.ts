export type Found = { name: string; lat: number; lng: number }

let last = 0

// Nominatim policy: max 1 request/second, identified by the browser's Referer (no custom UA).
export async function searchPlaces(q: string): Promise<Found[]> {
  if (!q.trim()) return []
  try {
    // Reserve the slot before awaiting so concurrent calls queue 1s apart.
    const wait = Math.max(last + 1000 - Date.now(), 0)
    last = Date.now() + wait
    if (wait > 0) await new Promise((r) => setTimeout(r, wait))
    const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=5&countrycodes=th&q=${encodeURIComponent(q)}`)
    if (!res.ok) return []
    const rows = (await res.json()) as { display_name: string; lat: string; lon: string }[]
    return rows.map((r) => ({ name: r.display_name, lat: Number(r.lat), lng: Number(r.lon) })).filter((r) => Number.isFinite(r.lat) && Number.isFinite(r.lng))
  } catch {
    return []
  }
}

/** "13.7563, 100.5018" -> point, or null when out of range or malformed. */
export function parseCoords(s: string): { lat: number; lng: number } | null {
  const m = s.trim().match(/^(-?\d+(?:\.\d+)?)\s*[,\s]\s*(-?\d+(?:\.\d+)?)$/)
  if (!m) return null
  const lat = Number(m[1]), lng = Number(m[2])
  return Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? { lat, lng } : null
}

/** Opens the point in Google Maps. A plain link, so no API key. Null for a place with no pin. */
export const mapsUrl = (p: { lat: number; lng: number }) => (p.lat === 0 && p.lng === 0 ? null : `https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}`)
