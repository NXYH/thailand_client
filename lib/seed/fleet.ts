import type { Service, Testimonial, Transfers, Vehicle } from "../types.ts"

// Stock photos from Wikimedia Commons (see public/images/CREDITS.txt) until the client sends their own.
const ac = "Air conditioning"
const driver = "English-speaking driver"
const v = (id: string, name: string, type: Vehicle["type"], seats: number, bags: number, images: string[], features: string[], pricePerDay: number): Vehicle =>
  ({ id, name, type, seats, bags, images, features: [ac, driver, ...features], pricePerDay, published: true })

export const seedFleet: Vehicle[] = [
  v("camry", "Toyota Camry", "Sedan", 3, 2, ["/images/fleet-camry-1.webp", "/images/fleet-camry-2.webp"], ["Hotel pickup and drop", "Free bottled water"], 3500),
  v("fortuner", "Toyota Fortuner", "SUV", 6, 4, ["/images/fleet-fortuner-3.webp", "/images/fleet-fortuner-1.webp", "/images/fleet-fortuner-2.webp"], ["Extra legroom", "Roof rack for large bags"], 5500),
  v("innova", "Toyota Innova", "Van", 7, 5, ["/images/fleet-innova-3.webp", "/images/fleet-innova-1.webp", "/images/fleet-innova-2.webp"], ["Three rows of seats", "Good for families"], 4800),
  v("h1", "Hyundai H1", "Van", 10, 7, ["/images/fleet-h1-1.webp", "/images/fleet-h1-2.webp"], ["Reclining seats", "Charging point at every row"], 6500),
  v("commuter", "Toyota Commuter", "Minibus", 13, 10, ["/images/fleet-commuter-3.webp", "/images/fleet-commuter-2.webp", "/images/fleet-commuter-1.webp"], ["Large luggage space", "Overhead reading lights"], 8000),
  v("coach", "Coach", "Coach", 35, 30, ["/images/fleet-coach-1.webp"], ["Reclining seats", "Microphone for the guide", "Luggage bay"], 14000),
]

const r = (id: string, name: string, city: string, product: string, quote: string, rating = 5): Testimonial =>
  ({ id, name, city, product, quote, rating, published: true })

export const seedTestimonials: Testimonial[] = [
  r("r1", "Neha and Rohan", "Pune", "Phi Phi Island boat trip", "We had no package and no plan. One quick chat later we had Phi Phi booked, and the pickup came right on time."),
  r("r2", "Anjali Mehta", "Ahmedabad", "Krabi 4 islands by long-tail", "We are pure vegetarian, so food was my biggest worry. They arranged Jain meals on the boat without any fuss."),
  r("r3", "Vikram Nair", "Kochi", "Phuket Experience", "My parents and kids all came along and everyone loved it. Seeing the price in rupees made planning so easy."),
  r("r4", "The Reddy family", "Hyderabad", "Grand Palace and Wat Arun", "The guide kept the kids interested for the whole day, and we changed our date in a couple of minutes.", 4),
  r("r5", "Priya and Arjun", "Bengaluru", "Grand Thailand", "Our honeymoon highlight. The canoe through the caves was magical, and everything was sorted before we landed."),
  r("r6", "Sandeep Kaur", "Chandigarh", "Toyota Commuter", "We were 11 of us, with a lot of luggage. The van was clean, the driver was patient and the price was exactly what we were told.", 4),
]

// Sample transfer rates in rupees, until the client sends the real rate sheet. Edited under Admin > Fleet.
const zones: [string, number][] = [["Patong", 1], ["Kata and Karon", 1.1], ["Phuket Town", 0.9], ["Kamala and Surin", 1], ["Bang Tao and Laguna", 0.85], ["Rawai and Nai Harn", 1.25], ["Khao Lak", 1.9], ["Krabi (Ao Nang)", 3.6]]
const base: Record<Service, number> = { airport: 2200, hotel: 1600, driver: 3500 } // sedan
const round = (n: number) => Math.round(n / 50) * 50
export const seedTransfers: Transfers = {
  zones: zones.map(([z]) => z),
  rates: Object.fromEntries(zones.flatMap(([z, k]) => (Object.keys(base) as Service[]).map((s) => {
    const sedan = round(base[s] * (s === "driver" ? Math.max(k, 1) : k))
    return [`${s}|${z}`, { sedan, suv: round(sedan * 1.35), van: round(sedan * 1.6), premium: round(sedan * 2.1) }]
  }))),
}
