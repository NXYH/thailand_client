import type { Addon, Hotel, Package, Tier } from "../types.ts"
import { place as p } from "./place.ts"

const paymentPolicy = "70% at booking, confirms your spot · 30% balance 15 days before travel"

// Child, toddler and infant prices are set by hand; "off" is a percentage taken off adult and child prices.
const tier = (stars: 3 | 4 | 5, adult: number, child: number, toddler: number, off = 0): Tier => {
  const sale = (n: number) => (off ? Math.round((n * (1 - off / 100)) / 100) * 100 : null)
  return { stars, prices: {
    adult: { price: adult, discountPrice: sale(adult) }, child: { price: child, discountPrice: sale(child) },
    toddler: { price: toddler, discountPrice: null }, infant: { price: 0, discountPrice: null },
  } }
}
const hotel = (id: string, name: string, stars: 3 | 4 | 5, city: string, nights: number, amenities: string[], image: string): Hotel =>
  ({ id, name, stars, city, nights, amenities, image })
const addon = (id: string, type: Addon["type"], name: string, description: string, image: string, adult: number, child: number, perPerson = true): Addon =>
  ({ id, type, name, description, image, adult, child, perPerson })

const gstTcs = "5% GST and 2% TCS on the package price"
const end = "Anything not mentioned under inclusions"

const bring = ["Passport with 6 months validity, and printed copies", "Light cotton clothes, plus one outfit covering shoulders and knees for temples", "Swimwear, sunscreen and a hat", "Any regular medicines, with the prescription", "A universal travel adaptor"]
const advisories = ["Island days use speedboats. They are not suitable for guests with heart conditions, back, neck or spine problems, or for pregnant guests. Tell us and we will swap in a gentler day.", "Tell us about any medical condition or mobility need when you book."]

const list: Package[] = [
  {
    id: "phuket-5d4n", title: "Phuket Experience", nights: 4, themes: ["Beach", "Family", "Island hopping"], badge: "🔥 Popular", flightIncluded: false, published: true, paymentPolicy,
    description: "Five easy days in Phuket. Two island days by boat, a morning in the old town, and time to rest by the pool. We handle every pickup, so you only need to turn up.",
    images: ["/images/pkg-phuket-1.webp", "/images/hero-phuket-2.webp", "/images/phi-phi-2.webp"],
    days: [
      { n: 1, title: "Arrive in Phuket", summary: "We meet you at the airport and take you to your hotel. The evening is free for Patong beach and the night market.", meals: "Dinner on your own", overnight: "Overnight stay in Phuket", places: [
        p("Patong Beach", 7.8961, 98.2961, "Phuket's busiest beach, with a long sand front, shops and cafes. Sunset here is worth the short walk.", ["Sunset on the sand", "Evening walk along the promenade", "Dinner at a beach cafe"], ["/images/patong-beach-1.webp"], "Evening"),
      ] },
      { n: 2, title: "Phi Phi Islands", summary: "A full day by speedboat to Maya Bay, Pileh Lagoon and Phi Phi Don. Snorkel gear and lunch are included.", meals: "Breakfast, Lunch", overnight: "Overnight stay in Phuket", places: [
        p("Maya Bay", 7.6781, 98.7653, "The cliff-wrapped bay from the film The Beach. You walk a short path from the pier to the sand.", ["Walk the beach", "Photos from the pier"], ["/images/phi-phi-1.webp"], "45 min"),
        p("Phi Phi Don", 7.7407, 98.7784, "The main island, where lunch is served beside the water. Swim and snorkel before the ride back.", ["Lunch on the island", "Swim and snorkel", "Viewpoint walk"], ["/images/phi-phi-don-1.webp"], "3 hrs"),
      ] },
      { n: 3, title: "James Bond Island", summary: "Cruise Phang Nga Bay, paddle a sea canoe into the caves and stop for lunch in a stilt village.", meals: "Breakfast, Lunch", overnight: "Overnight stay in Phuket", places: [
        p("Khao Phing Kan", 8.2746, 98.5013, "The twin rocks from The Man with the Golden Gun. The viewpoint is a short walk from the boat.", ["Photos at the viewpoint", "Sea canoe through the caves"], ["/images/james-bond-1.webp"], "1 hr"),
        p("Koh Panyee", 8.3144, 98.5006, "A fishing village on stilts, with lunch served over the water.", ["Lunch over the water", "Walk the village lanes"], ["/images/koh-panyee-1.webp"], "1 hr 30 min"),
      ] },
      { n: 4, title: "Phuket town and temples", summary: "A relaxed city day. See the Big Buddha, Wat Chalong and the painted shophouses of the old town.", meals: "Breakfast", overnight: "Overnight stay in Phuket", places: [
        p("Big Buddha", 7.8274, 98.3126, "A 45 metre white marble Buddha on a hilltop, with views over Chalong Bay and the south of the island.", ["Climb to the base", "Photos of the bay", "Light incense"], ["/images/pkg-phuket-1.webp"], "1 hr"),
        p("Wat Chalong", 7.8461, 98.3374, "Phuket's best-known temple, with a golden chedi and a quiet courtyard.", ["Walk the courtyard", "See the chedi"], ["/images/wat-chalong-1.webp"], "45 min"),
        p("Old Phuket Town", 7.8841, 98.3883, "Sino-Portuguese shophouses in pastel colours. Stop for coffee and walk the lanes before the afternoon free time.", ["Walk Thalang Road", "Coffee in a shophouse cafe", "Sunday walking street if you are here"], ["/images/pkg-phuket-2.webp"], "2 hrs"),
      ] },
      { n: 5, title: "Fly home", summary: "A slow morning, a last swim and a private transfer to the airport.", meals: "Breakfast", places: [
        p("Kata Beach", 7.8199, 98.2987, "A calm, wide beach with soft sand, good for one last morning swim before checkout.", ["Morning swim", "Last coffee by the sea"], ["/images/kata-beach-1.webp"], "2 hrs"),
      ] },
    ],
    tiers: [tier(3, 32000, 24000, 9000, 6), tier(4, 40500, 30500, 11000, 6)],
    inclusions: ["4 nights in your chosen hotel, twin sharing", "4 breakfasts", "2 lunches on the island tours", "Airport pickup and drop in a private car", "Phi Phi island tour by speedboat", "James Bond Island tour with sea canoe", "National park fees", "English-speaking guide on tour days"],
    exclusions: ["International flights from India", "Lunch and dinner not listed in the itinerary", "Travel insurance", gstTcs, end],
    hotels: [
      hotel("pkt-3", "Patong Bay Inn", 3, "Phuket", 4, ["Pool", "Wi-Fi", "Breakfast"], "/images/hotel-phuket-1.webp"),
      hotel("pkt-4", "Karon Sands Resort", 4, "Phuket", 4, ["Pool", "Spa", "Beach access", "Breakfast"], "/images/hotel-phuket-2.webp"),
    ],
    addons: [
      addon("pkt-parasail", "Activity", "Parasailing over Patong", "15 minutes in the air over Patong Bay, with a boat ride from the pier.", "/images/addon-parasailing.webp", 1500, 900),
      addon("pkt-show", "Activity", "Phuket FantaSea show", "Evening cultural show with a Veg buffet dinner and hotel transfer.", "/images/addon-fantasea.webp", 2800, 2400),
      addon("pkt-car", "Service", "Private car for a free day", "A car and driver for 8 hours, shared by your whole group.", "/images/fleet-innova-1.webp", 3500, 0, false),
    ],
  },
  {
    id: "phuket-krabi-6d5n", title: "Phuket + Krabi", nights: 5, themes: ["Beach", "Couples", "Islands"], flightIncluded: false, published: true, paymentPolicy,
    description: "Two coasts in six days. Start with Phuket's islands and bays, cross to Krabi by road, and spend the last days on quieter beaches with limestone cliffs behind them.",
    images: ["/images/pkg-krabi-1.webp", "/images/pkg-krabi-2.webp", "/images/krabi-3.webp"],
    days: [
      { n: 1, title: "Arrive in Phuket", summary: "Airport pickup, hotel check-in and an easy evening at Kata beach.", meals: "Dinner on your own", overnight: "Overnight stay in Phuket", places: [
        p("Kata Beach", 7.8199, 98.2987, "A wide, calm beach with soft sand, good for a first evening swim.", ["Sunset swim", "Dinner by the beach"], ["/images/kata-beach-1.webp"], "Evening"),
      ] },
      { n: 2, title: "Phi Phi Islands", summary: "Full day by speedboat to Maya Bay, Pileh Lagoon and Phi Phi Don, with lunch on the island.", meals: "Breakfast, Lunch", overnight: "Overnight stay in Phuket", places: [
        p("Maya Bay", 7.6781, 98.7653, "The cliff-wrapped bay from the film The Beach.", ["Walk the beach", "Photos from the pier"], ["/images/phi-phi-1.webp"], "45 min"),
        p("Pileh Lagoon", 7.6853, 98.7686, "A quiet green lagoon where the water stays calm.", ["Swim in the lagoon", "Snorkel over the coral"], ["/images/pileh-lagoon-1.webp"], "1 hr"),
        p("Phi Phi Don", 7.7407, 98.7784, "Lunch and free time on the main island.", ["Lunch on the island", "Beach time"], ["/images/phi-phi-don-1.webp"], "2 hrs"),
      ] },
      { n: 3, title: "Phuket to Krabi", summary: "Visit Big Buddha in the morning, then travel to Krabi by road. Check in and walk Ao Nang beach before dinner.", meals: "Breakfast", overnight: "Overnight stay in Krabi", places: [
        p("Big Buddha", 7.8274, 98.3126, "A 45 metre marble Buddha with views over the south of Phuket.", ["Climb to the base", "Photos of the bay"], ["/images/pkg-phuket-1.webp"], "1 hr"),
        p("Ao Nang Beach", 8.0319, 98.8222, "Krabi's main beach town, with cafes along the sand and limestone cliffs at either end.", ["Sunset walk", "Dinner at a beachside cafe"], ["/images/pkg-krabi-1.webp"], "Evening"),
      ] },
      { n: 4, title: "Krabi 4 islands", summary: "Long-tail boat between Koh Poda, Chicken Island, Tup Island and Phra Nang Cave Beach, with lunch on the sand.", meals: "Breakfast, Lunch", overnight: "Overnight stay in Krabi", places: [
        p("Koh Poda", 7.9806, 98.8396, "White sand and shallow turquoise water, with lunch under the trees.", ["Swim and snorkel", "Beach lunch"], ["/images/krabi-1.webp"], "2 hrs"),
        p("Chicken Island", 7.9553, 98.8486, "Named for the rock that looks like a chicken's head, with a busy reef around it.", ["Snorkel the reef"], ["/images/pkg-krabi-2.webp"], "45 min"),
        p("Phra Nang Cave Beach", 8.0072, 98.8386, "A beach below tall cliffs, with a small cave shrine.", ["Visit the cave shrine", "Swim at the beach"], ["/images/hero-krabi-2.webp"], "1 hr 30 min"),
      ] },
      { n: 5, title: "Railay and Tiger Cave", summary: "A free day. Most guests take the short boat to Railay in the morning, and we can add Tiger Cave Temple for the stairs and the view.", meals: "Breakfast", overnight: "Overnight stay in Krabi", places: [
        p("Railay Beach", 8.0112, 98.8381, "A beach cut off by cliffs, reached only by boat from Ao Nang.", ["Swim and sunbathe", "Walk to the lagoon viewpoint"], ["/images/krabi-2.webp"], "4 hrs"),
        p("Tiger Cave Temple", 8.1233, 98.9078, "A temple at the foot of a cliff, with 1,237 steps to the top. The view over the plains is wide and quiet.", ["Climb the steps", "Meet the monks at the base"], ["/images/tiger-cave-1.webp"], "2 hrs"),
      ] },
      { n: 6, title: "Fly home", summary: "Breakfast, checkout and a private transfer to Krabi airport.", meals: "Breakfast", places: [
        p("Krabi Town", 8.0863, 98.9063, "The riverfront town near the airport, where we stop for last-minute shopping if your flight allows.", ["Walk the riverfront", "Pick up dried fruit and snacks"], ["/images/krabi-town-1.webp"], "1 hr"),
      ] },
    ],
    tiers: [tier(3, 38500, 29000, 10500), tier(4, 48000, 36000, 12500, 5)],
    inclusions: ["5 nights in your chosen hotels, twin sharing", "5 breakfasts", "2 lunches on the island tours", "Airport pickup and drop in a private car", "Private car from Phuket to Krabi", "Phi Phi island tour by speedboat", "Krabi 4 islands tour by long-tail", "National park fees in Phuket"],
    exclusions: ["International flights from India", "National park fee in Krabi (about 400 baht per person)", "Lunch and dinner not listed in the itinerary", gstTcs, end],
    hotels: [
      hotel("pk-3a", "Kata Palm Hotel", 3, "Phuket", 2, ["Pool", "Wi-Fi", "Breakfast"], "/images/hotel-phuket-3.webp"),
      hotel("pk-3b", "Ao Nang Garden Hotel", 3, "Krabi", 3, ["Pool", "Wi-Fi", "Breakfast"], "/images/hotel-krabi-1.webp"),
      hotel("pk-4a", "Kata Horizon Resort", 4, "Phuket", 2, ["Pool", "Spa", "Beach access", "Breakfast"], "/images/hotel-phuket-4.webp"),
      hotel("pk-4b", "Ao Nang Cliff Resort", 4, "Krabi", 3, ["Pool", "Spa", "Sea view", "Breakfast"], "/images/hotel-krabi-2.webp"),
    ],
    addons: [
      addon("pk-kayak", "Activity", "Mangrove kayaking in Krabi", "2 hours paddling through the mangrove channels near Ao Nang.", "/images/james-bond-2.webp", 1800, 1300),
      addon("pk-spa", "Service", "Thai massage, 1 hour", "A 1-hour traditional massage at a spa near your hotel, with pickup.", "/images/addon-massage.webp", 1400, 0),
      addon("pk-photo", "Service", "Beach photo session", "A 1-hour photographer for your family or couple, with 30 edited photos by email.", "/images/hero-krabi-2.webp", 5500, 0, false),
    ],
  },
  {
    id: "bangkok-pattaya-5d4n", title: "Bangkok + Pattaya", nights: 4, themes: ["City", "Culture", "Family"], flightIncluded: false, published: true, paymentPolicy,
    description: "Three nights in Bangkok for the temples, markets and river, then one night by the sea in Pattaya. A good first Thailand trip, especially with children or parents.",
    images: ["/images/pkg-bangkok-1.webp", "/images/pkg-bangkok-2.webp", "/images/bangkok-2.webp"],
    days: [
      { n: 1, title: "Arrive in Bangkok", summary: "Airport pickup and check-in. In the evening, take a short ride to Asiatique, a riverside night bazaar with a Ferris wheel.", meals: "Dinner on your own", overnight: "Bangkok", places: [
        p("Asiatique The Riverfront", 13.7044, 100.5033, "An old shipyard turned into a riverside market, with shops and food stalls.", ["Walk the riverfront", "Ride the Ferris wheel", "Veg dinner at a food court"], ["/images/asiatique-1.webp"], "Evening"),
      ] },
      { n: 2, title: "Temples of old Bangkok", summary: "See the Grand Palace, Wat Pho and Wat Arun with a guide, then end the day with a Chinatown walk.", meals: "Breakfast", overnight: "Bangkok", places: [
        p("Grand Palace", 13.75, 100.4913, "The royal palace and home of the Emerald Buddha.", ["See the Emerald Buddha", "Walk the courtyards"], ["/images/bangkok-1.webp"], "2 hrs"),
        p("Wat Pho", 13.7465, 100.4927, "Home to the 46 metre Reclining Buddha.", ["See the Reclining Buddha", "Drop coins in the 108 bowls"], ["/images/pkg-bangkok-1.webp"], "1 hr"),
        p("Wat Arun", 13.7437, 100.4888, "The riverside Temple of Dawn, reached by ferry.", ["Climb the central tower", "Cross by ferry"], ["/images/bangkok-2.webp"], "1 hr"),
      ] },
      { n: 3, title: "Floating market and Pratunam", summary: "An early start for Damnoen Saduak floating market and the Maeklong train market. Come back for a late afternoon of shopping at Pratunam.", meals: "Breakfast", overnight: "Bangkok", places: [
        p("Damnoen Saduak Floating Market", 13.5185, 99.9583, "Boats full of fruit and noodles in narrow canals.", ["Paddle boat ride", "Taste mango sticky rice"], ["/images/market-1.webp"], "2 hrs"),
        p("Maeklong Railway Market", 13.4079, 99.9993, "A market on the tracks, with awnings that fold back for the train.", ["Watch the train pass"], ["/images/maeklong-1.webp"], "1 hr"),
        p("Pratunam Market", 13.7507, 100.5399, "A busy daily market for clothes, bags and gifts, with street food at the edges.", ["Shop for clothes and gifts", "Coconut ice cream"], ["/images/pratunam-1.webp"], "2 hrs"),
      ] },
      { n: 4, title: "Bangkok to Pattaya", summary: "Drive to Pattaya. Visit the Sanctuary of Truth in the afternoon and spend the evening on the beachfront.", meals: "Breakfast", overnight: "Pattaya", places: [
        p("Sanctuary of Truth", 12.9733, 100.8892, "A giant temple carved from wood, standing over the sea. A guide walks you through it.", ["Guided walk inside", "Photos of the carvings"], ["/images/pattaya-2.webp"], "2 hrs"),
        p("Pattaya Beach Road", 12.9345, 100.8771, "The main seafront, with cafes, food stalls and the evening breeze.", ["Evening walk", "Dinner by the beach"], ["/images/pattaya-beach-1.webp"], "Evening"),
      ] },
      { n: 5, title: "Koh Larn and fly home", summary: "A morning speedboat to Koh Larn for a swim, then a private transfer to Bangkok airport.", meals: "Breakfast", places: [
        p("Koh Larn", 12.9167, 100.7833, "A small island with clear water, 30 minutes from Pattaya by speedboat.", ["Swim at Tawaen Beach", "Beach lunch if time allows"], ["/images/koh-larn-1.webp"], "3 hrs"),
      ] },
    ],
    tiers: [tier(3, 29500, 22500, 8500), tier(4, 38000, 28500, 10500, 7)],
    inclusions: ["4 nights in your chosen hotels, twin sharing", "4 breakfasts", "Airport pickup and drop in a private car", "Grand Palace and Wat Arun tour with a guide", "Floating market tour", "Sanctuary of Truth entry", "Speedboat to Koh Larn", "Private car from Bangkok to Pattaya"],
    exclusions: ["International flights from India", "Lunch and dinner", "Travel insurance", gstTcs, end],
    hotels: [
      hotel("bp-3a", "Sukhumvit Stay", 3, "Bangkok", 3, ["Wi-Fi", "Breakfast", "Near the BTS"], "/images/hotel-bangkok-1.webp"),
      hotel("bp-3b", "Pattaya Bay Hotel", 3, "Pattaya", 1, ["Pool", "Wi-Fi", "Breakfast"], "/images/hotel-pattaya-1.webp"),
      hotel("bp-4a", "Riverside Bangkok Hotel", 4, "Bangkok", 3, ["Pool", "River view", "Breakfast"], "/images/hotel-bangkok-2.webp"),
      hotel("bp-4b", "Pattaya Seaview Resort", 4, "Pattaya", 1, ["Pool", "Sea view", "Breakfast"], "/images/hotel-pattaya-2.webp"),
    ],
    addons: [
      addon("bp-cruise", "Activity", "Chao Phraya dinner cruise", "2 hours on the river with a Veg buffet dinner and hotel transfer.", "/images/addon-cruise.webp", 2400, 1600),
      addon("bp-nongnooch", "Activity", "Nong Nooch Tropical Garden", "Half day at the gardens and cultural show, with entry and pickup.", "/images/addon-nong-nooch.webp", 2200, 1700),
      addon("bp-late", "Service", "Late checkout, 1 room", "Keep your room until 4 PM on the last day, if your flight is in the evening.", "/images/hotel-bangkok-3.webp", 1500, 0, false),
    ],
  },
  {
    id: "grand-thailand-8d7n", title: "Grand Thailand", nights: 7, themes: ["Culture", "Beach", "Honeymoon", "Family"], badge: "🔥 Best seller", flightIncluded: false, published: true, paymentPolicy,
    description: "Eight days across the best of Thailand. Three nights in Bangkok for the temples and markets, then a flight to Phuket for four nights of islands, caves and slow beach days.",
    images: ["/images/hero-bangkok-2.webp", "/images/pkg-phuket-2.webp", "/images/james-bond-2.webp"],
    days: [
      { n: 1, title: "Arrive in Bangkok", summary: "Airport pickup and check-in. An easy evening at Asiatique by the river.", meals: "Dinner on your own", overnight: "Bangkok", places: [
        p("Asiatique The Riverfront", 13.7044, 100.5033, "A riverside night bazaar in an old shipyard.", ["Walk the riverfront", "Ride the Ferris wheel"], ["/images/asiatique-1.webp"], "Evening"),
      ] },
      { n: 2, title: "Temples of old Bangkok", summary: "Grand Palace, Wat Pho and Wat Arun with a guide.", meals: "Breakfast", overnight: "Bangkok", places: [
        p("Grand Palace", 13.75, 100.4913, "The royal palace and home of the Emerald Buddha.", ["See the Emerald Buddha", "Walk the courtyards"], ["/images/bangkok-1.webp"], "2 hrs"),
        p("Wat Pho", 13.7465, 100.4927, "Home to the 46 metre Reclining Buddha.", ["See the Reclining Buddha"], ["/images/pkg-bangkok-1.webp"], "1 hr"),
        p("Wat Arun", 13.7437, 100.4888, "The riverside Temple of Dawn.", ["Climb the central tower", "Cross by ferry"], ["/images/bangkok-2.webp"], "1 hr"),
      ] },
      { n: 3, title: "Ayutthaya old capital", summary: "A day trip to Thailand's old capital, with temple ruins and a river cruise back to Bangkok.", meals: "Breakfast, Lunch", overnight: "Bangkok", places: [
        p("Wat Mahathat", 14.3567, 100.5678, "Find the Buddha head held in the roots of a banyan tree.", ["See the Buddha head in the tree", "Walk the ruins"], ["/images/ayutthaya-3.webp"], "1 hr 30 min"),
        p("Wat Chaiwatthanaram", 14.3453, 100.5436, "A riverside temple of tall towers, built in the Khmer style.", ["Walk the terraces", "Photos from the river"], ["/images/ayutthaya-2.webp"], "1 hr 30 min"),
      ] },
      { n: 4, title: "Fly to Phuket", summary: "An early visit to the floating market, then an afternoon flight to Phuket. Check in and watch the sunset at Promthep Cape.", meals: "Breakfast", overnight: "Overnight stay in Phuket", places: [
        p("Damnoen Saduak Floating Market", 13.5185, 99.9583, "Boats of fruit and noodles in narrow canals, best before the heat.", ["Paddle boat ride", "Taste mango sticky rice"], ["/images/market-1.webp"], "2 hrs"),
        p("Promthep Cape", 7.7627, 98.305, "The southern tip of Phuket, famous for sunsets.", ["Sunset over the sea", "Walk to the lighthouse"], ["/images/promthep-cape-1.webp"], "1 hr"),
      ] },
      { n: 5, title: "Phi Phi Islands", summary: "Full day by speedboat to Maya Bay, Pileh Lagoon and Phi Phi Don.", meals: "Breakfast, Lunch", overnight: "Overnight stay in Phuket", places: [
        p("Maya Bay", 7.6781, 98.7653, "The cliff-wrapped bay from the film The Beach.", ["Walk the beach", "Photos from the pier"], ["/images/phi-phi-1.webp"], "45 min"),
        p("Phi Phi Don", 7.7407, 98.7784, "Lunch and free time on the main island.", ["Lunch on the island", "Swim and snorkel"], ["/images/phi-phi-don-1.webp"], "3 hrs"),
      ] },
      { n: 6, title: "James Bond Island", summary: "Cruise Phang Nga Bay and paddle a sea canoe through the caves.", meals: "Breakfast, Lunch", overnight: "Overnight stay in Phuket", places: [
        p("Khao Phing Kan", 8.2746, 98.5013, "The twin rocks from The Man with the Golden Gun.", ["Photos at the viewpoint"], ["/images/james-bond-1.webp"], "1 hr"),
        p("Panak Island", 8.2706, 98.5469, "Sea caves reached by canoe, with a paddler.", ["Sea canoe through the caves", "Spot monkeys on the rocks"], ["/images/james-bond-2.webp"], "1 hr 30 min"),
      ] },
      { n: 7, title: "Phuket at your pace", summary: "A free day. Most guests see the Big Buddha and the old town, or simply stay by the pool.", meals: "Breakfast", overnight: "Overnight stay in Phuket", places: [
        p("Big Buddha", 7.8274, 98.3126, "A 45 metre white marble Buddha with views of the bay.", ["Climb to the base", "Photos of the bay"], ["/images/pkg-phuket-1.webp"], "1 hr"),
        p("Old Phuket Town", 7.8841, 98.3883, "Pastel shophouses, cafes and small shops.", ["Walk Thalang Road", "Coffee in a shophouse cafe"], ["/images/pkg-phuket-2.webp"], "2 hrs"),
      ] },
      { n: 8, title: "Fly home", summary: "Breakfast, checkout and a private transfer to Phuket airport.", meals: "Breakfast", places: [
        p("Kata Beach", 7.8199, 98.2987, "A calm, wide beach, good for one last morning swim.", ["Morning swim"], ["/images/kata-beach-1.webp"], "2 hrs"),
      ] },
    ],
    tiers: [tier(3, 58000, 43500, 14000), tier(4, 69000, 51500, 16500, 5), tier(5, 88000, 66000, 20000)],
    inclusions: ["7 nights in your chosen hotels, twin sharing", "7 breakfasts", "3 lunches on the tour days", "1 economy flight from Bangkok to Phuket with 20 kg bag", "Airport pickup and drop in a private car", "Grand Palace and Wat Arun tour with a guide", "Damnoen Saduak floating market visit", "Ayutthaya day trip with river cruise", "Phi Phi and James Bond Island tours by boat"],
    exclusions: ["International flights from India", "Lunch and dinner not listed in the itinerary", "Travel insurance", gstTcs, end],
    hotels: [
      hotel("gt-3a", "Sukhumvit Stay", 3, "Bangkok", 3, ["Wi-Fi", "Breakfast", "Near the BTS"], "/images/hotel-bangkok-1.webp"),
      hotel("gt-3b", "Patong Bay Inn", 3, "Phuket", 4, ["Pool", "Wi-Fi", "Breakfast"], "/images/hotel-phuket-1.webp"),
      hotel("gt-4a", "Riverside Bangkok Hotel", 4, "Bangkok", 3, ["Pool", "River view", "Breakfast"], "/images/hotel-bangkok-2.webp"),
      hotel("gt-4b", "Karon Sands Resort", 4, "Phuket", 4, ["Pool", "Spa", "Beach access", "Breakfast"], "/images/hotel-phuket-2.webp"),
      hotel("gt-5a", "Chao Phraya Grand", 5, "Bangkok", 3, ["Infinity pool", "Spa", "River view", "Breakfast"], "/images/hotel-bangkok-3.webp"),
      hotel("gt-5b", "Kata Royal Beach Resort", 5, "Phuket", 4, ["Private beach", "Spa", "Kids club", "Breakfast"], "/images/hotel-krabi-2.webp"),
    ],
    addons: [
      addon("gt-elephant", "Activity", "Phuket elephant sanctuary", "Half day with rescued elephants. No riding, and Veg lunch included.", "/images/elephant-1.webp", 3900, 3000),
      addon("gt-show", "Activity", "Phuket FantaSea show", "Evening cultural show with a Veg buffet dinner and hotel transfer.", "/images/addon-fantasea.webp", 2800, 2400),
      addon("gt-car", "Service", "Private car for a free day", "A car and driver for 8 hours, shared by your whole group.", "/images/fleet-innova-1.webp", 3500, 0, false),
    ],
  },
]

export const seedPackages: Package[] = list.map((p) => ({ bring, advisories, ...(p.id === "phuket-5d4n" ? { booked: "300+" } : {}), ...p })) // booked: sample figure
