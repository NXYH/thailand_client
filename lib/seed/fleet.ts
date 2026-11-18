import type { Testimonial, Vehicle } from "../types.ts"

// Vehicle photos are placeholders until the client sends real ones.
const ac = "Air conditioning"
const driver = "English-speaking driver"
const v = (id: string, name: string, type: Vehicle["type"], seats: number, bags: number, image: string, features: string[], pricePerDay: number): Vehicle =>
  ({ id, name, type, seats, bags, images: [image], features: [ac, driver, ...features], pricePerDay, published: true })

export const seedFleet: Vehicle[] = [
  v("camry", "Toyota Camry", "Sedan", 3, 2, "/images/bangkok-1.jpg", ["Hotel pickup and drop", "Free bottled water"], 3500),
  v("fortuner", "Toyota Fortuner", "SUV", 6, 4, "/images/bangkok-2.jpg", ["Extra legroom", "Roof rack for large bags"], 5500),
  v("innova", "Toyota Innova", "Van", 7, 5, "/images/market-3.jpg", ["Three rows of seats", "Good for families"], 4800),
  v("h1", "Hyundai H1", "Van", 10, 7, "/images/bangkok-3.jpg", ["Reclining seats", "Charging point at every row"], 6500),
  v("commuter", "Toyota Commuter", "Minibus", 13, 10, "/images/market-1.jpg", ["Large luggage space", "Overhead reading lights"], 8000),
  v("coach", "Coach", "Coach", 35, 30, "/images/hero-bangkok.jpg", ["Reclining seats", "Microphone for the guide", "Luggage bay"], 14000),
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
