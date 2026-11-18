import type { Blog, Contact, DayTour, Package, Testimonial, Vehicle } from "../types.ts"

// Sample content so the demo looks complete. Task 4 expands it; the owner replaces it from /admin.
const stay = ["Hotel pickup and drop", "Veg and Jain lunch on request"]
const skip = ["Flights and hotel stay", "Personal shopping and tips"]
const stop = (name: string, lat: number, lng: number, description: string, image: string) => ({
  id: name.toLowerCase().replace(/\W+/g, "-"), name, lat, lng, description, activities: [], images: [image],
})
type T = Omit<DayTour, "duration" | "childPrice" | "published" | "stops"> & { stops: [string, number, number][] }
const tour = ({ stops, ...t }: T): DayTour => ({
  ...t, duration: "Full day", childPrice: null, published: true,
  stops: stops.map(([n, lat, lng]) => stop(n, lat, lng, `Stop at ${n}.`, t.images[0]!)),
})

export const seedTours: DayTour[] = ([
  { id: "phi-phi", title: "Phi Phi Island boat trip", location: "Phuket", description: "A full day by speedboat to Maya Bay, Pileh Lagoon and Viking Cave, with time to swim and snorkel in clear water and lunch on Phi Phi Don.", timing: "7:30 AM to 5:00 PM", inclusions: [...stay, "Speedboat with life jackets", "Snorkel gear", "National park fee"], exclusions: skip, price: 4200, discountPrice: 3499, images: ["/images/phi-phi-1.jpg", "/images/phi-phi-2.jpg", "/images/phi-phi-3.jpg"], stops: [["Maya Bay", 7.6781, 98.7653], ["Pileh Lagoon", 7.6853, 98.7686], ["Phi Phi Don", 7.7407, 98.7784]] },
  { id: "james-bond", title: "James Bond Island and sea canoe", location: "Phuket", description: "Cruise through Phang Nga Bay, paddle a canoe into limestone caves and stand in front of the famous Khao Tapu rock.", timing: "8:00 AM to 5:30 PM", inclusions: [...stay, "Long-tail boat", "Sea canoe with paddler", "National park fee"], exclusions: skip, price: 4500, discountPrice: 3799, images: ["/images/james-bond-1.jpg", "/images/james-bond-2.jpg", "/images/james-bond-3.jpg"], stops: [["Khao Phing Kan", 8.2746, 98.5013], ["Panak Island", 8.2706, 98.5469]] },
  { id: "krabi-four-islands", title: "Krabi 4 islands by long-tail", location: "Krabi", description: "Hop between Koh Poda, Chicken Island, Tup Island and Phra Nang Cave Beach. At low tide you can walk across the sandbar.", timing: "8:30 AM to 4:00 PM", inclusions: [...stay, "Long-tail boat", "Snorkel gear", "Drinking water and fruit"], exclusions: [...skip, "National park fee (about ₹800)"], price: 2800, discountPrice: 2299, images: ["/images/krabi-2.jpg", "/images/krabi-1.jpg", "/images/krabi-3.jpg"], stops: [["Koh Poda", 7.9806, 98.8396], ["Chicken Island", 7.9553, 98.8486], ["Phra Nang Cave Beach", 8.0072, 98.8386]] },
  { id: "elephant-sanctuary", title: "Elephant sanctuary half day", location: "Chiang Mai", description: "Feed rescued elephants, walk beside them through the forest and watch them bathe in the river. No riding, no shows.", timing: "8:00 AM to 1:00 PM", inclusions: [...stay, "Sanctuary entry", "Fruit for feeding", "Change of clothes for the river"], exclusions: skip, price: 3900, discountPrice: 3499, images: ["/images/elephant-1.jpg", "/images/elephant-2.jpg"], stops: [["Mae Taeng valley", 19.1226, 98.9411], ["Mae Taeng river", 19.1331, 98.9464]] },
  { id: "doi-suthep", title: "Doi Suthep temple evening", location: "Chiang Mai", description: "Ride up the mountain to Chiang Mai's golden temple, see the sun set over the city and stay for the evening chanting.", timing: "3:30 PM to 7:30 PM", inclusions: ["Hotel pickup and drop", "Temple entry", "English-speaking guide"], exclusions: [...skip, "Dinner"], price: 1800, discountPrice: null, images: ["/images/doi-suthep-1.jpg", "/images/doi-suthep-2.jpg"], stops: [["Wat Phra That Doi Suthep", 18.8049, 98.9216], ["Doi Suthep viewpoint", 18.8031, 98.9208]] },
  { id: "white-temple", title: "White Temple day trip", location: "Chiang Mai", description: "A long day north to Wat Rong Khun, the Blue Temple and the Golden Triangle viewpoint, where Thailand meets Laos and Myanmar.", timing: "7:00 AM to 8:00 PM", inclusions: [...stay, "Air-conditioned van", "Temple entry", "English-speaking guide"], exclusions: skip, price: 3400, discountPrice: 2899, images: ["/images/white-temple-1.jpg", "/images/white-temple-2.jpg"], stops: [["Wat Rong Khun", 19.8244, 99.7631], ["Wat Rong Suea Ten", 19.9187, 99.8497], ["Golden Triangle", 20.3522, 100.0828]] },
  { id: "bangkok-temples", title: "Grand Palace and Wat Arun", location: "Bangkok", description: "See the Emerald Buddha, the Reclining Buddha at Wat Pho, and cross the Chao Phraya by boat to Wat Arun.", timing: "8:00 AM to 3:00 PM", inclusions: [...stay, "All temple entry fees", "River ferry", "English-speaking guide"], exclusions: skip, price: 2600, discountPrice: 2199, images: ["/images/bangkok-1.jpg", "/images/bangkok-2.jpg", "/images/bangkok-3.jpg"], stops: [["Grand Palace", 13.7500, 100.4913], ["Wat Pho", 13.7465, 100.4927], ["Wat Arun", 13.7437, 100.4888]] },
  { id: "floating-market", title: "Damnoen Saduak floating market", location: "Bangkok", description: "Glide through the canals in a paddle boat, buy mango sticky rice from the vendors and watch the train pass through Maeklong market.", timing: "6:30 AM to 1:30 PM", inclusions: ["Hotel pickup and drop", "Paddle boat ride", "Air-conditioned van"], exclusions: [...skip, "Lunch"], price: 2400, discountPrice: 1999, images: ["/images/market-1.jpg", "/images/market-2.jpg", "/images/market-3.jpg"], stops: [["Damnoen Saduak Floating Market", 13.5185, 99.9583], ["Maeklong Railway Market", 13.4079, 99.9993]] },
  { id: "ayutthaya", title: "Ayutthaya old capital", location: "Bangkok", description: "Walk among the temple ruins of Thailand's old capital, find the Buddha head in the tree roots at Wat Mahathat and ride back on the river.", timing: "7:30 AM to 5:30 PM", inclusions: [...stay, "Temple entry fees", "River cruise", "English-speaking guide"], exclusions: skip, price: 2900, discountPrice: null, images: ["/images/ayutthaya-1.jpg", "/images/ayutthaya-2.jpg", "/images/ayutthaya-3.jpg"], stops: [["Wat Mahathat", 14.3567, 100.5678], ["Wat Chaiwatthanaram", 14.3453, 100.5436]] },
  { id: "pattaya-truth", title: "Sanctuary of Truth and Koh Larn", location: "Pattaya", description: "Morning at Koh Larn's beaches by speedboat, then a guided walk through the giant hand-carved wooden temple by the sea.", timing: "8:00 AM to 4:30 PM", inclusions: [...stay, "Speedboat to Koh Larn", "Sanctuary entry"], exclusions: [...skip, "Water sports"], price: 3200, discountPrice: 2699, images: ["/images/pattaya-1.jpg", "/images/pattaya-2.jpg"], stops: [["Koh Larn", 12.9167, 100.7833], ["Sanctuary of Truth", 12.9733, 100.8892]] },
] as T[]).map(tour)

const ages = (a: number, c: number, t: number) => ({
  adult: { price: a, discountPrice: null }, child: { price: c, discountPrice: null },
  toddler: { price: t, discountPrice: null }, infant: { price: 0, discountPrice: null },
})
export const seedPackages: Package[] = [{
  id: "phuket-5d4n", title: "Phuket Escape 5D / 4N", nights: 4, themes: ["Beach", "Family"],
  description: "Five days in Phuket with the islands, the old town and a free evening to shop.",
  images: ["/images/phi-phi-1.jpg"], flightIncluded: false,
  days: [1, 2, 3, 4, 5].map((n) => ({ n, title: `Day ${n}`, summary: "Sample itinerary day.", places: [] })),
  tiers: [{ stars: 3, prices: ages(32000, 22000, 9000) }, { stars: 4, prices: ages(41000, 28000, 11000) }],
  inclusions: ["Breakfast daily", "Airport transfers", "Phi Phi island tour"], exclusions: ["Flights", "Lunch and dinner"],
  hotels: [
    { id: "h3", name: "Patong Bay Inn", stars: 3, city: "Phuket", nights: 4, amenities: ["Pool", "Wi-Fi"], image: "/images/phi-phi-2.jpg" },
    { id: "h4", name: "Karon Sands Resort", stars: 4, city: "Phuket", nights: 4, amenities: ["Pool", "Spa", "Beach access"], image: "/images/phi-phi-3.jpg" },
  ],
  addons: [
    { id: "a-parasail", type: "Activity", name: "Parasailing", description: "15 minutes over Patong Bay.", image: "/images/phi-phi-1.jpg", adult: 1500, child: 900, perPerson: true },
    { id: "a-transfer", type: "Service", name: "Private airport transfer", description: "Car for the whole group.", image: "/images/phi-phi-2.jpg", adult: 2500, child: 0, perPerson: false },
  ],
  paymentPolicy: "30% to confirm, balance 14 days before travel.", published: true,
}]

export const seedFleet: Vehicle[] = [
  { id: "sedan", name: "Toyota Camry", type: "Sedan", seats: 4, bags: 2, images: ["/images/bangkok-1.jpg"], features: ["Air conditioning", "Hotel pickup"], pricePerDay: 3500, published: true },
  { id: "suv", name: "Toyota Fortuner", type: "SUV", seats: 7, bags: 4, images: ["/images/bangkok-2.jpg"], features: ["Air conditioning", "Extra legroom"], pricePerDay: 5500, published: true },
  { id: "van", name: "Toyota Commuter", type: "Van", seats: 12, bags: 10, images: ["/images/bangkok-3.jpg"], features: ["Air conditioning", "Large luggage space"], pricePerDay: 8000, published: true },
]

export const seedBlogs: Blog[] = [{
  id: "b1", slug: "first-time-in-phuket", title: "First time in Phuket: a simple guide", category: "Guides",
  cover: "/images/phi-phi-1.jpg", excerpt: "What to book, when to go and how many days you need.",
  html: "<p>Sample post. Replace it from the admin panel.</p>", date: "2026-11-01",
  related: [{ kind: "tour", id: "phi-phi" }], published: true,
}]

const r = (id: string, name: string, city: string, product: string, quote: string, rating = 5): Testimonial =>
  ({ id, name, city, product, quote, rating, published: true })
export const seedTestimonials: Testimonial[] = [
  r("r1", "Neha and Rohan", "Pune", "Phi Phi Island boat trip", "We had no package and no plan. One quick chat later we had Phi Phi booked, and the pickup came right on time."),
  r("r2", "Anjali Mehta", "Ahmedabad", "Krabi 4 islands by long-tail", "We are pure vegetarian, so food was my biggest worry. They arranged Jain meals on the boat without any fuss."),
  r("r3", "Vikram Nair", "Kochi", "Elephant sanctuary half day", "My parents and kids all came along and everyone loved it. Seeing the price in rupees made planning so easy."),
  r("r4", "The Reddy family", "Hyderabad", "Grand Palace and Wat Arun", "The guide kept the kids interested for the whole day, and we changed our date in a couple of minutes.", 4),
  r("r5", "Priya and Arjun", "Bengaluru", "James Bond Island and sea canoe", "Our honeymoon highlight. The canoe through the caves was magical, and everything was sorted before we landed."),
  r("r6", "Sandeep Kaur", "Chandigarh", "Damnoen Saduak floating market", "Early start but completely worth it. The driver was friendly and the prices were exactly what we were told.", 4),
  r("r7", "Farhan Shaikh", "Mumbai", "White Temple day trip", "A long day made easy. Comfortable van, a great guide, and we were dropped right back at our hotel."),
  r("r8", "Meera Iyer", "Chennai", "Sanctuary of Truth and Koh Larn", "I travelled with my mother and they took such good care of us. We have already booked again for next year."),
]

const policy = "Sample policy text. Replace it from the admin panel before going live."
export const seedContact: Contact = {
  name: "Chalo Thailand",
  tagline: "Thailand day tours for Indian travellers",
  about: "We help Indian travellers see the best of Thailand, one day at a time. Pick the tours you like, tell us who is coming, and we sort out the pickups, the boats and the meals.",
  address: "Phuket, Thailand", phone: "", email: "hello@example.com",
  hours: "9:00 AM to 8:00 PM Thailand time, every day",
  whatsapp: { tours: "", packages: "", fleet: "" },
  socials: { instagram: "", facebook: "", youtube: "" },
  tatLicence: "",
  stats: { travellers: null, rating: null, years: null },
  listings: [
    { name: "Google Maps", rating: 4.8, url: "", sample: true },
    { name: "Tripadvisor", rating: 4.7, url: "", sample: true },
    { name: "Trustpilot", rating: 4.6, url: "", sample: true },
    { name: "Agoda", rating: 4.5, url: "", sample: true },
  ],
  policies: { privacy: policy, terms: policy, cancellation: policy },
}
