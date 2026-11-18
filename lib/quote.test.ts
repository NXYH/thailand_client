import assert from "node:assert/strict"
import { test } from "node:test"
import {
  addonCost, durationLabel, cheapestTier, fitsGroup, fleetMessage, fromPrice, packageMessage, packageTotal,
  rupees, tourMessage, tourTotal, validateFleet, validatePackage, validEmail, whatsappUrl,
  type FleetForm, type PackageForm, type TourForm,
} from "./quote.ts"
import type { Addon, DayTour, Package, Vehicle } from "./types.ts"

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
  const ff: FleetForm = { ...who, people: 5, boarding: "Hotel", dropoff: "Airport", days: 3, date: "" }
  assert.ok(validateFleet({ ...ff, boarding: " " }).boarding)
  assert.deepEqual(validateFleet(ff), {})
})

test("messages", () => {
  const tf: TourForm = { ...who, date: "2026-12-01", adults: 2, children: 1, pickup: "", notes: "" }
  const tm = tourMessage([tour], tf)
  for (const s of ["*Name:* Priya", "1 December 2026", "Estimated total: ₹", "Estimate only"]) assert.ok(tm.includes(s), s)
  assert.doesNotMatch(tm, /Pickup|Notes/)
  const tm2 = tourMessage([{ ...tour, childPrice: 2000 }, { ...tour, title: "Krabi", price: 1500, discountPrice: null }], tf)
  for (const s of ["2 × ₹3,499 + 1 × ₹2,000 = ₹8,998", "2 × ₹1,500 + 1 × ₹1,500 = ₹4,500", "Estimated total: ₹13,498"]) assert.ok(tm2.includes(s), s)
  assert.ok(tourMessage([tour], { ...tf, children: 0 }).includes("   2 × ₹3,499 = ₹6,998"))
  const pm = packageMessage({ ...pkg, addons: [perPerson] } as Package, { ...pf, stars: 5, addons: ["a1"] })
  for (const s of ["5★", "*Duration:* 5D / 4N", "Adults: 2 × ₹45,000", "Children: 1 × ₹30,000", "Infants: 1 (free)", "Estimated total: ₹1,34,800", "- Parasail: ₹4,800"]) assert.ok(pm.includes(s), s)
  const pm2 = packageMessage({ ...pkg, addons: [perPerson, perBooking] } as Package, { ...pf, addons: ["a1", "a2"] })
  const addonLines = pm2.split("\n").filter((l) => l.startsWith("- "))
  assert.equal(addonLines.length, 2)
  for (const l of addonLines) assert.match(l, /^- .+: ₹[\d,]+$/)
  assert.doesNotMatch(packageMessage(pkg, { ...pf, counts: { ...counts, infant: 0 } }), /Infants/)
  const fm = fleetMessage(vs[0]!, { ...who, people: 5, boarding: "Hotel", dropoff: "Airport", days: 3, date: "" })
  for (const s of ["Van 4", "*People:* 5", "*Boarding:*", "*Drop-off:*", "*Days:* 3"]) assert.ok(fm.includes(s), s)
})
