import assert from "node:assert/strict"
import { test } from "node:test"
import {
  addonCost, durationLabel, cheapestTier, fitsGroup, fromPrice, packageLines, packageQuote, packageTotal, quoteCode, quoteMessage, quoteTotals,
  rupees, tourTotal, transferPrice, transferQuote, tripLines, tripQuote, tripTotal, validatePackage, validateTour, validateTransfer, waNumbers, encodeQuote, decodeQuote, validEmail, vehicleClassFor, whatsappUrl,
  type PackageForm, type TourForm, type TransferForm,
} from "./quote.ts"
import type { Addon, DayTour, Package, Transfers, Vehicle } from "./types.ts"

const tour = { id: "t", title: "Phi Phi", location: "Phuket", timing: "7 AM", price: 4200, discountPrice: 3499, childPrice: null } as DayTour
const ap = (price: number, discountPrice: number | null = null) => ({ price, discountPrice })
const pkg = {
  id: "p", title: "Phuket Escape", nights: 4, addons: [], days: [{}, {}, {}, {}, {}],
  tiers: [
    { stars: 3, prices: { adult: ap(30000, 28000), child: ap(20000), toddler: ap(8000), infant: ap(0) } },
    { stars: 5, prices: { adult: ap(45000), child: ap(30000), toddler: ap(10000), infant: ap(0) } },
  ],
} as unknown as Package
const counts = { adult: 2, child: 1, toddler: 1, infant: 1 }
const who = { name: "Priya", mobile: "9820012345", email: "" }
const pf: PackageForm = { ...who, date: "2026-12-01", counts, stars: 3, addons: [], notes: "" }
const perPerson = { id: "a1", name: "Parasail", adult: 1500, child: 900, perPerson: true } as Addon
const perBooking = { id: "a2", name: "Airport transfer", adult: 2500, child: 0, perPerson: false } as Addon
const vs = [4, 7, 12, 15].map((seats) => ({ id: `v${seats}`, name: `Van ${seats}`, seats, published: seats !== 15 })) as Vehicle[]

test("basics", () => {
  assert.equal(rupees(123456), "₹1,23,456")
  assert.equal(durationLabel(5, 4), "5D / 4N")
  assert.equal(validEmail(""), true)
  assert.equal(validEmail("a@b"), false)
  assert.equal(whatsappUrl("", "hi"), "https://wa.me/?text=hi")
  assert.equal(whatsappUrl("+66 81-234", "a & b\n"), "https://wa.me/6681234?text=a%20%26%20b%0A")
})

test("tour total", () => {
  assert.equal(tourTotal(tour, 2, 1), 3499 * 3)
  assert.equal(tourTotal({ ...tour, childPrice: 2000 }, 2, 1), 3499 * 2 + 2000)
})

test("package total, add-ons and from price", () => {
  assert.equal(packageTotal(pkg, pf), 28000 * 2 + 20000 + 8000)
  assert.equal(addonCost(perPerson, counts), 1500 * 2 + 900 * 2)
  assert.equal(packageTotal({ ...pkg, addons: [perPerson] } as Package, { ...pf, addons: ["a1"] }), 84000 + 4800)
  assert.equal(packageTotal({ ...pkg, addons: [perBooking] } as Package, { ...pf, addons: ["a2"] }), 84000 + 2500)
  assert.equal(fromPrice(pkg), 28000)
  assert.equal(fromPrice({ ...pkg, tiers: [] }), 0)
  assert.deepEqual(cheapestTier(pkg), { price: 30000, discountPrice: 28000 })
  assert.deepEqual(cheapestTier({ ...pkg, tiers: [pkg.tiers[1]!, pkg.tiers[0]!] }), { price: 30000, discountPrice: 28000 })
  assert.deepEqual(cheapestTier({ ...pkg, tiers: [] }), { price: 0, discountPrice: null })
})

test("fitsGroup", () => {
  assert.deepEqual(fitsGroup(vs, 5).map((v) => v.id), ["v7", "v12"])
  assert.deepEqual(fitsGroup(vs, 60), [])
  assert.equal(fitsGroup(vs, 0).length, 3)
})

test("validation", () => {
  assert.ok(validatePackage({ ...pf, counts: { ...counts, adult: 0 } }).adult)
  assert.ok(validatePackage({ ...pf, mobile: "123" }).mobile)
  assert.deepEqual(validatePackage(pf), {})
  assert.ok(validateTransfer({ ...tf0, pickup: " " }).pickup)
  assert.ok(validateTransfer({ ...tf0, zone: "" }).zone)
  assert.ok(validateTransfer({ ...tf0, service: "driver", days: 0 }).days)
  assert.deepEqual(validateTransfer(tf0), {})
})

const cfg: Transfers = { zones: ["Patong"], rates: { "airport|Patong": { sedan: 2000, suv: 2700, van: 3200, premium: 4200 }, "driver|Patong": { sedan: 3500 } } }
const tf0: TransferForm = { ...who, service: "airport", pickup: "Phuket Airport", zone: "Patong", date: "2026-12-01", time: "14:30", adults: 2, kids: 1, days: 1, premium: false, remarks: "" }

test("vehicle class by passengers", () => {
  assert.deepEqual([1, 3, 4, 5, 6, 10, 11, 0].map((n) => vehicleClassFor(n)), ["sedan", "sedan", "suv", "suv", "van", "van", null, null])
  assert.equal(vehicleClassFor(5, true), "premium")
  assert.equal(vehicleClassFor(6, true), "van") // premium only seats 5
})

test("transfer price", () => {
  assert.equal(transferPrice(cfg, tf0), 2000) // 2 adults + 1 kid = 3 seats, sedan
  assert.equal(transferPrice(cfg, { ...tf0, kids: 2 }), 2700)
  assert.equal(transferPrice(cfg, { ...tf0, premium: true }), 4200)
  assert.equal(transferPrice(cfg, { ...tf0, service: "driver", days: 3 }), 10500)
  assert.equal(transferPrice(cfg, { ...tf0, service: "driver", kids: 3 }), null) // no SUV rate: price on request
  assert.equal(transferPrice(cfg, { ...tf0, zone: "Nowhere" }), null)
  assert.equal(transferPrice(cfg, { ...tf0, adults: 11 }), null)
})

test("quotes", () => {
  const tf: TourForm = { ...who, date: "2026-12-01", adults: 2, children: 1, pickup: "", notes: "" }
  const trip = { tours: [{ ...tour, childPrice: 2000 }, { ...tour, title: "Krabi", price: 1500, discountPrice: null }], packages: [], cars: [] }
  assert.deepEqual(tripLines(trip, 2, 1).map((l) => [l.detail, l.amount]), [["2 × ₹3,499 + 1 × ₹2,000", 8998], ["2 × ₹1,500 + 1 × ₹1,500", 4500]])
  assert.equal(tripLines(trip, 2, 0)[0]!.detail, "2 × ₹3,499")

  // GST is a separate line, rounded to the rupee.
  assert.deepEqual(quoteTotals({ lines: tripLines(trip, 2, 1), gstPercent: 5 }), { subtotal: 13498, gst: 675, total: 14173 })
  assert.deepEqual(quoteTotals({ lines: [], gstPercent: 5 }), { subtotal: 0, gst: 0, total: 0 })
  assert.deepEqual(quoteTotals({ lines: [{ label: "x", amount: 100 }], gstPercent: 0 }), { subtotal: 100, gst: 0, total: 100 })

  const pl = packageLines({ ...pkg, addons: [perPerson, perBooking] } as Package, { ...pf, stars: 5, addons: ["a1", "a2"] })
  assert.deepEqual(pl.map((l) => [l.label, l.detail, l.amount]), [
    ["Adults", "2 × ₹45,000", 90000], ["Children", "1 × ₹30,000", 30000], ["Toddlers", "1 × ₹10,000", 10000], ["Infants", "1 (free)", 0],
    ["Parasail", "Add-on", 4800], ["Airport transfer", "Add-on", 2500],
  ])
  // The lines add up to the live total the form shows.
  assert.equal(pl.reduce((s, l) => s + l.amount, 0), packageTotal({ ...pkg, addons: [perPerson, perBooking] } as Package, { ...pf, stars: 5, addons: ["a1", "a2"] }))
  assert.ok(!packageLines(pkg, { ...pf, counts: { ...counts, infant: 0 } }).some((l) => l.label === "Infants"))

  assert.equal(quoteCode(new Date("2026-12-17T10:00:00Z"), () => 0), "IG-261217-2222")
  assert.match(quoteCode(), /^IG-\d{6}-[2-9A-HJ-NP-Z]{4}$/)

  const q = { ...tripQuote(trip, tf, 5, "+66 81"), code: "IG-261217-7K3F", date: "" }
  assert.equal(q.title, "Day tour booking")
  assert.deepEqual(q.details, [["Travel date", "1 December 2026"], ["Travellers", "2 adults, 1 child"]]) // empty pickup and notes drop out
  const m = quoteMessage(q)
  for (const x of ["*Quote IG-261217-7K3F*", "*Name:* Priya", "1. *Phi Phi (Phuket)*: ₹8,998", "Subtotal: ₹13,498", "GST (5%): ₹675", "*Total: ₹14,173*", "Estimate only"]) assert.ok(m.includes(x), x)

  const hotels = [{ stars: 3, city: "Phuket" }, { stars: 3, city: "Krabi" }, { stars: 5, city: "Phuket" }]
  const pq = packageQuote({ ...pkg, hotels } as unknown as Package, { ...pf, hotels: { Krabi: "Ao Nang Garden Hotel" } }, 5, "")
  assert.ok(pq.details.some(([k, v]) => k === "Hotels" && v === "Phuket: any 3★ hotel, best available; Krabi: Ao Nang Garden Hotel"))
  assert.equal(pq.title, "Phuket Escape (5D / 4N)")

  const tq = transferQuote(cfg, tf0, 5, "")
  assert.deepEqual(tq.lines, [{ label: "Airport to hotel: Phuket Airport to Patong", detail: "Sedan", amount: 2000 }])
  assert.ok(tq.details.some(([k, v]) => k === "Passengers" && v === "2 adults, 1 child"))
})

test("round 3: dates, car days, WhatsApp fallback, shareable quotes", () => {
  const tf2: TourForm = { ...who, date: "", adults: 2, children: 0, pickup: "", notes: "" }
  assert.deepEqual(Object.keys(validateTour(tf2)), ["date"])
  assert.deepEqual(validateTour({ ...tf2, date: "2027-01-05" }), {})
  assert.ok(validatePackage({ ...pf, date: "" }).date)

  const cars = { tours: [], packages: [], cars: [{ id: "c", name: "Innova", seats: 6, pricePerDay: 4000, published: true } as Vehicle] }
  assert.equal(tripTotal(cars, 2, 0), 4000)
  assert.equal(tripTotal(cars, 2, 0, 3), 12000)
  assert.deepEqual(tripLines(cars, 2, 0, 3).map((l) => l.amount), [12000])

  assert.deepEqual(waNumbers({ phone: "+66 1", whatsapp: { tours: "", packages: "+66 2", fleet: " " } }), { tours: "+66 2", packages: "+66 2", fleet: "+66 2" })
  assert.equal(waNumbers({ phone: "+66 1", whatsapp: { tours: "+66 3", packages: "", fleet: "" } }).fleet, "+66 1")

  const q = { ...tripQuote(cars, { ...tf2, name: "Priya ₹ शर्मा", date: "2027-01-05", days: 2 }, 5, "+66 81"), code: "IG-270105-AB2C", date: "2027-01-01T00:00:00.000Z" }
  const data = encodeQuote(q)
  assert.match(data, /^[\w-]+$/)
  assert.deepEqual(decodeQuote(data), q)
  assert.equal(decodeQuote("not-a-quote"), null)
  assert.equal(decodeQuote(encodeQuote({ ...q, lines: "x" } as never)), null)
})
