import { AGES, type Addon, type Age, type Contact, type DayTour, type Line, type Package, type Quote, type Service, type Transfers, type Vehicle, type VehicleClass } from "./types.ts"
import type { TripItems } from "./cart.ts"

export const rupees = (n: number) => "₹" + n.toLocaleString("en-IN")
export const sale = (p: { price: number; discountPrice: number | null }) => p.discountPrice ?? p.price
const digits = (s: string) => s.replace(/\D/g, "")
export const validMobile = (s: string) => /^\+?[\d\s()-]{10,20}$/.test(s) && digits(s).length >= 10
export const validEmail = (s: string) => s === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)
// ponytail: no saved number falls back to WhatsApp's contact picker instead of a dead button.
export const whatsappUrl = (phone: string, text: string) =>
  `https://wa.me/${digits(phone)}?text=${encodeURIComponent(text)}`
/** Each product's WhatsApp number, falling back to the general number and then the phone, so a blank field in admin never leaves a dead button. */
export const waNumbers = (c: Pick<Contact, "whatsapp" | "phone">): Contact["whatsapp"] => {
  const general = c.whatsapp.packages.trim() || c.phone
  return { tours: c.whatsapp.tours.trim() || general, packages: general, fleet: c.whatsapp.fleet.trim() || general }
}
export const durationLabel = (days: number, nights: number) => `${days}D / ${nights}N`

export type Who = { name: string; mobile: string; email: string }
/** `days` is how long any cars in the trip are hired for. */
export type TourForm = Who & { date: string; adults: number; children: number; pickup: string; notes: string; days?: number }
/** `hotels` maps a city to the hotel the customer picked there; a missing city means any hotel of the tier. */
export type PackageForm = Who & { date: string; counts: Record<Age, number>; stars: 3 | 4 | 5; addons: string[]; notes: string; hotels?: Record<string, string> }
export type TransferForm = Who & { service: Service; pickup: string; zone: string; date: string; time: string; flight?: string; adults: number; kids: number; days: number; premium: boolean; remarks: string }
export type Errors = Partial<Record<string, string>>

function who(f: Who): Errors {
  const e: Errors = {}
  if (!f.name.trim()) e.name = "Enter your name"
  if (!validMobile(f.mobile)) e.mobile = "Enter a valid mobile number"
  if (!validEmail(f.email)) e.email = "Enter a valid email"
  return e
}

// Keys are in the order the fields appear, so the first error is the first field on screen.
export const validateTour = (f: TourForm): Errors => ({
  ...(f.date ? {} : { date: "Choose a travel date" }),
  ...(f.adults >= 1 ? {} : { adults: "Add at least one adult" }),
  ...who(f),
})

export const validatePackage = (f: PackageForm): Errors => ({
  ...(f.date ? {} : { date: "Choose a travel date" }),
  ...(f.counts.adult >= 1 ? {} : { adult: "Add at least one adult" }),
  ...who(f),
})

export function validateTransfer(f: TransferForm): Errors {
  const e = who(f)
  if (!(f.adults >= 1)) e.adults = "Add at least one adult"
  if (!f.pickup.trim()) e.pickup = "Enter a pick-up point"
  if (!f.zone) e.zone = "Choose a drop-off area"
  if (!f.date) e.date = "Choose a travel date"
  if (f.service === "airport" && !f.time) e.time = "Enter your landing or pick-up time"
  if (f.service === "driver" && !(f.days >= 1)) e.days = "Enter at least one day"
  return e
}

export const tourTotal = (t: DayTour, adults: number, children: number) =>
  adults * sale(t) + children * (t.childPrice ?? sale(t))

export const addonCost = (a: Addon, c: Record<Age, number>) =>
  a.perPerson ? c.adult * a.adult + (c.child + c.toddler) * a.child : a.adult

export const packageTotal = (p: Package, f: PackageForm) => {
  const tier = p.tiers.find((t) => t.stars === f.stars)
  const base = tier ? AGES.reduce((s, { key }) => s + f.counts[key] * sale(tier.prices[key]), 0) : 0
  return base + p.addons.filter((a) => f.addons.includes(a.id)).reduce((s, a) => s + addonCost(a, f.counts), 0)
}

/** Adult price of the tier with the lowest sale price, for "Starting from" tags. */
export const cheapestTier = (p: Package): { price: number; discountPrice: number | null } =>
  p.tiers.map((t) => t.prices.adult).reduce<{ price: number; discountPrice: number | null } | null>((m, a) => (!m || sale(a) < sale(m) ? a : m), null) ?? { price: 0, discountPrice: null }
export const fromPrice = (p: Package) => sale(cheapestTier(p))

export const fitsGroup = (vs: Vehicle[], people: number) =>
  vs.filter((v) => v.published && (people <= 0 || v.seats >= people)).sort((a, b) => a.seats - b.seats)


/** Lowest-priced hotel tier, used to estimate a package inside a mixed trip. */
const cheapTier = (p: Package) => p.tiers.reduce<Package["tiers"][number] | null>((m, t) => (!m || sale(t.prices.adult) < sale(m.prices.adult) ? t : m), null)

export const tripTotal = (t: TripItems, adults: number, children: number, carDays = 1) =>
  t.tours.reduce((s, x) => s + tourTotal(x, adults, children), 0) +
  t.packages.reduce((s, p) => {
    const tier = cheapTier(p)
    return s + (tier ? adults * sale(tier.prices.adult) + children * sale(tier.prices.child) : 0)
  }, 0) +
  t.cars.reduce((s, v) => s + v.pricePerDay * Math.max(carDays, 1), 0)

// ---- Transfers: fixed prices by service, drop-off area and vehicle class.

export const SERVICES: { key: Service; label: string }[] = [
  { key: "airport", label: "Airport to hotel" },
  { key: "hotel", label: "Hotel to hotel" },
  { key: "driver", label: "Private driver" },
]
export const CLASSES: { key: VehicleClass; label: string }[] = [
  { key: "sedan", label: "Sedan" },
  { key: "suv", label: "SUV" },
  { key: "van", label: "Van" },
  { key: "premium", label: "Premium" },
]
export const PREMIUM_MAX = 5
/** Every adult and child takes a seat. 1 to 3 ride in a sedan, 4 to 5 in an SUV, 6 to 10 in a van; above that we arrange it by hand. */
export const vehicleClassFor = (pax: number, premium = false): VehicleClass | null =>
  pax < 1 || pax > 10 ? null : premium && pax <= PREMIUM_MAX ? "premium" : pax <= 3 ? "sedan" : pax <= 5 ? "suv" : "van"

export const rateKey = (service: Service, zone: string) => `${service}|${zone}`
/** Fixed price for the transfer, or null when there is no vehicle class or no rate for it (shown as "price on request"). */
export function transferPrice(cfg: Transfers, f: Pick<TransferForm, "service" | "zone" | "adults" | "kids" | "days" | "premium">): number | null {
  const cls = vehicleClassFor(f.adults + f.kids, f.premium)
  const rate = cls && cfg.rates[rateKey(f.service, f.zone)]?.[cls]
  return rate ? rate * (f.service === "driver" ? Math.max(f.days, 1) : 1) : null
}

// ---- Quotes: one list of lines feeds the quote page, the PDF and the WhatsApp message, so they cannot disagree.

// Date inputs give yyyy-mm-dd, which parses as UTC, so format in UTC or it can slip a day.
export const day = (d: string) => (d ? new Date(d).toLocaleDateString("en-IN", { dateStyle: "long", timeZone: "UTC" }) : "")
const PLURAL: Record<Age, string> = { adult: "Adults", child: "Children", toddler: "Toddlers", infant: "Infants" }
const times = (n: number, price: number) => (price ? `${n} × ${rupees(price)}` : `${n} (free)`)
const people = (adults: number, children: number) => `${adults} ${adults === 1 ? "adult" : "adults"}${children > 0 ? `, ${children} ${children === 1 ? "child" : "children"}` : ""}`
/** Detail rows shown above the lines; empty values drop out. */
const rows = (...r: [string, string | number][]): [string, string][] => r.flatMap(([k, v]) => (String(v).trim() ? [[k, String(v).trim()] as [string, string]] : []))

// ponytail: the code is made in the browser, so it is unique enough for a demo but not sequential. The backend issues official ones.
const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ" // no 0/O or 1/I, so a code read aloud is not misheard
export const quoteCode = (now = new Date(), rand: () => number = Math.random) =>
  `IG-${now.toISOString().slice(2, 10).replace(/-/g, "")}-${Array.from({ length: 4 }, () => ALPHABET[Math.floor(rand() * ALPHABET.length)]).join("")}`

/** GST is always its own line, rounded to the rupee. */
export function quoteTotals(q: Pick<Quote, "lines" | "gstPercent">) {
  const subtotal = q.lines.reduce((s, l) => s + l.amount, 0)
  const gst = Math.round((subtotal * q.gstPercent) / 100)
  return { subtotal, gst, total: subtotal + gst }
}

export const tripLines = (t: TripItems, adults: number, children: number, carDays = 1): Line[] => [
  ...t.packages.map((p) => {
    const tier = cheapTier(p)
    return { label: `${p.title} (${durationLabel(p.days.length, p.nights)})`, detail: tier ? `${tier.stars}★ hotels, lowest tier · ${times(adults, sale(tier.prices.adult))}${children > 0 ? ` + ${times(children, sale(tier.prices.child))}` : ""}` : "Price on request", amount: tier ? adults * sale(tier.prices.adult) + children * sale(tier.prices.child) : 0 }
  }),
  ...t.tours.map((x) => ({ label: `${x.title} (${x.location})`, detail: `${times(adults, sale(x))}${children > 0 ? ` + ${times(children, x.childPrice ?? sale(x))}` : ""}`, amount: tourTotal(x, adults, children) })),
  ...t.cars.map((v) => ({ label: `${v.name} (${v.seats} seats)`, detail: `Private car with driver · ${times(Math.max(carDays, 1), v.pricePerDay)} a day`, amount: v.pricePerDay * Math.max(carDays, 1) })),
]

export function packageLines(p: Package, f: PackageForm): Line[] {
  const tier = p.tiers.find((t) => t.stars === f.stars)
  return [
    ...AGES.filter(({ key }) => f.counts[key] > 0).map(({ key }) => ({ label: PLURAL[key], detail: tier ? times(f.counts[key], sale(tier.prices[key])) : String(f.counts[key]), amount: tier ? f.counts[key] * sale(tier.prices[key]) : 0 })),
    ...p.addons.filter((a) => f.addons.includes(a.id)).map((a) => ({ label: a.name, detail: "Add-on", amount: addonCost(a, f.counts) })),
  ]
}

type Draft = Omit<Quote, "code" | "date">

export const tripQuote = (t: TripItems, f: TourForm, gstPercent: number, phone: string): Draft => ({
  title: !t.packages.length && !t.cars.length ? "Day tour booking" : "Trip quote", who: { name: f.name.trim(), mobile: f.mobile.trim(), email: f.email.trim() }, gstPercent, phone,
  details: rows(["Travel date", day(f.date)], ["Travellers", people(f.adults, f.children)], ["Hotel or pickup area", f.pickup], ["Notes", f.notes]),
  lines: tripLines(t, f.adults, f.children, f.days),
})

export const packageQuote = (p: Package, f: PackageForm, gstPercent: number, phone: string): Draft => ({
  title: `${p.title} (${durationLabel(p.days.length, p.nights)})`, who: { name: f.name.trim(), mobile: f.mobile.trim(), email: f.email.trim() }, gstPercent, phone,
  details: rows(
    ["Travel date", day(f.date)], ["Hotel tier", `${f.stars}★`],
    ["Hotels", [...new Set(p.hotels.filter((h) => h.stars === f.stars).map((h) => h.city))].map((city) => `${city}: ${f.hotels?.[city] || `any ${f.stars}★ hotel, best available`}`).join("; ")],
    ["Notes", f.notes],
  ),
  lines: packageLines(p, f),
})

export function transferQuote(cfg: Transfers, f: TransferForm, gstPercent: number, phone: string): Draft {
  const cls = vehicleClassFor(f.adults + f.kids, f.premium)
  const service = SERVICES.find((s) => s.key === f.service)!.label
  return {
    title: service, who: { name: f.name.trim(), mobile: f.mobile.trim(), email: f.email.trim() }, gstPercent, phone,
    details: rows(["Travel date", day(f.date)], ["Time", f.time], ["Flight number", f.service === "airport" ? (f.flight ?? "") : ""], ["Pick-up", f.pickup], [f.service === "driver" ? "Area" : "Drop-off area", f.zone], ["Passengers", people(f.adults, f.kids)], ["Remarks", f.remarks]),
    lines: [{ label: `${service}: ${f.pickup.trim()} to ${f.zone}`, detail: `${CLASSES.find((c) => c.key === cls)?.label ?? "Vehicle to be confirmed"}${f.service === "driver" ? ` · ${f.days} ${f.days === 1 ? "day" : "days"}` : ""}`, amount: transferPrice(cfg, f) ?? 0 }],
  }
}

// ponytail: with no backend, the whole quote rides in the link's #fragment so it opens on any device. The fragment never
// reaches the server. A customer could edit it, which is fine for an estimate that staff confirm; the backend replaces this.
const b64 = (s: string) => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
export const encodeQuote = (q: Quote) => b64(JSON.stringify(q))
export function decodeQuote(data: string): Quote | null {
  try {
    const bytes = Uint8Array.from(atob(data.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0))
    const q = JSON.parse(new TextDecoder().decode(bytes)) as Quote
    const ok = typeof q.code === "string" && typeof q.title === "string" && typeof q.who?.name === "string" && Array.isArray(q.details) && Array.isArray(q.lines) && q.lines.every((l) => typeof l.label === "string" && typeof l.amount === "number") && typeof q.gstPercent === "number"
    return ok ? q : null
  } catch {
    return null
  }
}

export const NOTE = "Estimate only. We confirm availability and your final price on WhatsApp."

export function quoteMessage(q: Quote) {
  const { subtotal, gst, total } = quoteTotals(q)
  return [
    `*Quote ${q.code}*`,
    `*${q.title}*`,
    "",
    `*Name:* ${q.who.name}`,
    `*Mobile:* ${q.who.mobile}`,
    ...(q.who.email ? [`*Email:* ${q.who.email}`] : []),
    ...q.details.map(([k, v]) => `*${k}:* ${v}`),
    "",
    ...q.lines.flatMap((l, i) => [`${i + 1}. *${l.label}*: ${l.amount ? rupees(l.amount) : l.detail?.includes("free") ? "free" : "on request"}`, ...(l.detail ? [`   ${l.detail}`] : [])]),
    "",
    `Subtotal: ${rupees(subtotal)}`,
    `GST (${q.gstPercent}%): ${rupees(gst)}`,
    `*Total: ${rupees(total)}*`,
    `_${NOTE}_`,
  ].join("\n")
}
