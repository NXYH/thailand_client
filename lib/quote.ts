import { AGES, type Addon, type Age, type DayTour, type Package, type Vehicle } from "./types.ts"
import type { TripItems } from "./cart.ts"

export const rupees = (n: number) => "₹" + n.toLocaleString("en-IN")
export const sale = (p: { price: number; discountPrice: number | null }) => p.discountPrice ?? p.price
const digits = (s: string) => s.replace(/\D/g, "")
export const validMobile = (s: string) => /^\+?[\d\s()-]{10,20}$/.test(s) && digits(s).length >= 10
export const validEmail = (s: string) => s === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)
// ponytail: no saved number falls back to WhatsApp's contact picker instead of a dead button.
export const whatsappUrl = (phone: string, text: string) =>
  `https://wa.me/${digits(phone)}?text=${encodeURIComponent(text)}`
export const durationLabel = (days: number, nights: number) => `${days}D / ${nights}N`

export type Who = { name: string; mobile: string; email: string }
export type TourForm = Who & { date: string; adults: number; children: number; pickup: string; notes: string }
export type PackageForm = Who & { date: string; counts: Record<Age, number>; stars: 3 | 4 | 5; addons: string[]; notes: string }
export type FleetForm = Who & { people: number; boarding: string; dropoff: string; days: number; date: string }
export type Errors = Partial<Record<string, string>>

function who(f: Who): Errors {
  const e: Errors = {}
  if (!f.name.trim()) e.name = "Enter your name"
  if (!validMobile(f.mobile)) e.mobile = "Enter a valid mobile number"
  if (!validEmail(f.email)) e.email = "Enter a valid email"
  return e
}

export const validateTour = (f: TourForm): Errors => ({
  ...who(f),
  ...(f.adults >= 1 ? {} : { adults: "Add at least one adult" }),
})

export const validatePackage = (f: PackageForm): Errors => ({
  ...who(f),
  ...(f.counts.adult >= 1 ? {} : { adult: "Add at least one adult" }),
})

export function validateFleet(f: FleetForm): Errors {
  const e = who(f)
  if (!(f.people >= 1)) e.people = "Add at least one person"
  if (!f.boarding.trim()) e.boarding = "Enter a boarding point"
  if (!f.dropoff.trim()) e.dropoff = "Enter a drop-off point"
  if (!(f.days >= 1)) e.days = "Enter at least one day"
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

// Date inputs give yyyy-mm-dd, which parses as UTC, so format in UTC or it can slip a day.
const day = (d: string) =>
  d ? new Date(d).toLocaleDateString("en-IN", { dateStyle: "long", timeZone: "UTC" }) : ""

const line = (label: string, v: string | number) => (v === "" ? [] : [`*${label}:* ${v}`])
const PLURAL: Record<Age, string> = { adult: "Adults", child: "Children", toddler: "Toddlers", infant: "Infants" }
const times = (n: number, price: number) => (price ? `${n} × ${rupees(price)}` : `${n} (free)`)
const NOTE = "_Estimate only, we'll confirm your final quote on WhatsApp._"

export function tourMessage(ts: DayTour[], f: TourForm) {
  const total = ts.reduce((s, t) => s + tourTotal(t, f.adults, f.children), 0)
  return [
    "*New day tour enquiry*",
    "",
    ...line("Name", f.name.trim()),
    ...line("Mobile", f.mobile.trim()),
    ...line("Email", f.email.trim()),
    ...line("Date", day(f.date)),
    ...line("Adults", f.adults),
    ...(f.children > 0 ? line("Children", f.children) : []),
    ...line("Pickup", f.pickup.trim()),
    ...line("Notes", f.notes.trim()),
    "",
    "*Tours selected:*",
    ...ts.flatMap((t, i) => [
      `${i + 1}. *${t.title}* (${t.location})`,
      `   ${t.timing}`,
      `   ${[times(f.adults, sale(t)), ...(f.children > 0 ? [times(f.children, t.childPrice ?? sale(t))] : [])].join(" + ")} = ${rupees(tourTotal(t, f.adults, f.children))}`,
    ]),
    "",
    `*Estimated total: ${rupees(total)}*`,
    NOTE,
  ].join("\n")
}

/** Lowest-priced hotel tier, used to estimate a package inside a mixed trip. */
const cheapTier = (p: Package) => p.tiers.reduce<Package["tiers"][number] | null>((m, t) => (!m || sale(t.prices.adult) < sale(m.prices.adult) ? t : m), null)

export const tripTotal = (t: TripItems, adults: number, children: number) =>
  t.tours.reduce((s, x) => s + tourTotal(x, adults, children), 0) +
  t.packages.reduce((s, p) => {
    const tier = cheapTier(p)
    return s + (tier ? adults * sale(tier.prices.adult) + children * sale(tier.prices.child) : 0)
  }, 0) +
  t.cars.reduce((s, v) => s + v.pricePerDay, 0)

/** One enquiry for everything in the trip. A tours-only trip keeps the day tour message. */
export function tripMessage(t: TripItems, f: TourForm) {
  if (!t.packages.length && !t.cars.length) return tourMessage(t.tours, f)
  return [
    "*New trip enquiry*",
    "",
    ...line("Name", f.name.trim()),
    ...line("Mobile", f.mobile.trim()),
    ...line("Email", f.email.trim()),
    ...line("Date", day(f.date)),
    ...line("Adults", f.adults),
    ...(f.children > 0 ? line("Children", f.children) : []),
    ...line("Pickup", f.pickup.trim()),
    ...line("Notes", f.notes.trim()),
    ...(t.packages.length ? ["", "*Packages:*", ...t.packages.flatMap((p, i) => {
      const tier = cheapTier(p)
      return [`${i + 1}. *${p.title}* (${durationLabel(p.days.length, p.nights)})`, ...(tier ? [`   from ${rupees(sale(tier.prices.adult))} per adult, ${tier.stars}★ hotels`] : [])]
    })] : []),
    ...(t.tours.length ? ["", "*Day tours:*", ...t.tours.flatMap((x, i) => [`${i + 1}. *${x.title}* (${x.location})`, `   ${times(f.adults, sale(x))}${f.children > 0 ? ` + ${times(f.children, x.childPrice ?? sale(x))}` : ""} = ${rupees(tourTotal(x, f.adults, f.children))}`])] : []),
    ...(t.cars.length ? ["", "*Private cars:*", ...t.cars.flatMap((v, i) => [`${i + 1}. *${v.name}* (${v.seats} seats)`, `   from ${rupees(v.pricePerDay)} per day`])] : []),
    "",
    `*Estimated total: ${rupees(tripTotal(t, f.adults, f.children))}*`,
    "_Packages are estimated at the lowest hotel tier and cars for one day._",
    NOTE,
  ].join("\n")
}

export function packageMessage(p: Package, f: PackageForm) {
  const picked = p.addons.filter((a) => f.addons.includes(a.id))
  const tier = p.tiers.find((t) => t.stars === f.stars)
  return [
    "*New package enquiry*",
    "",
    `*Package:* ${p.title}`,
    `*Duration:* ${durationLabel(p.days.length, p.nights)}`,
    ...line("Name", f.name.trim()),
    ...line("Mobile", f.mobile.trim()),
    ...line("Email", f.email.trim()),
    ...line("Date", day(f.date)),
    `*Hotel tier:* ${f.stars}★`,
    "*Travellers:*",
    ...AGES.filter(({ key }) => f.counts[key] > 0).map(({ key }) => `${PLURAL[key]}: ${tier ? times(f.counts[key], sale(tier.prices[key])) : f.counts[key]}`),
    ...(picked.length ? ["", "*Add-ons:*", ...picked.map((a) => `- ${a.name}: ${rupees(addonCost(a, f.counts))}`)] : []),
    ...line("Notes", f.notes.trim()),
    "",
    `*Estimated total: ${rupees(packageTotal(p, f))}*`,
    NOTE,
  ].join("\n")
}

export const fleetMessage = (v: Vehicle, f: FleetForm) =>
  [
    "*New vehicle enquiry*",
    "",
    `*Vehicle:* ${v.name}`,
    ...line("Name", f.name.trim()),
    ...line("Mobile", f.mobile.trim()),
    ...line("Email", f.email.trim()),
    ...line("Date", day(f.date)),
    `*People:* ${f.people}`,
    `*Boarding:* ${f.boarding.trim()}`,
    `*Drop-off:* ${f.dropoff.trim()}`,
    `*Days:* ${f.days}`,
  ].join("\n")
