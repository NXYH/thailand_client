import type { DayTour } from "../types.ts"
import { place as p } from "./place.ts"

const pickup = "Hotel pickup and drop in an air-conditioned van"
const guide = "English-speaking guide"
const skip = ["Flights and hotel stay", "Personal shopping and tips", "Anything not mentioned under inclusions"]

// Sample "what to bring" and health notes. Boat days carry the heart, spine and pregnancy advisory.
const bringBoat = ["Swimwear, a towel and a change of clothes", "Sunscreen, sunglasses and a hat", "A waterproof pouch for your phone", "Motion sickness tablets if you get seasick", "Some Thai baht for drinks and souvenirs"]
const bringCity = ["Clothes that cover shoulders and knees for temples", "Comfortable walking shoes", "Sunscreen and a hat", "Some Thai baht for snacks and souvenirs"]
const adviseBoat = ["Speedboats bounce on open water. This trip is not suitable for guests with heart conditions, or back, neck or spine problems.", "Not suitable for pregnant guests or infants under 1 year.", "Tell us about any medical condition when you book, so the crew can seat you well."]
const adviseCity = ["There is a fair amount of walking and some steps. Tell us if anyone in your group needs a slower pace or a wheelchair."]
const boat = new Set(["phi-phi", "james-bond", "krabi-four-islands"])
const booked: Record<string, string> = { "phi-phi": "500+", "james-bond": "350+", "bangkok-temples": "200+" } // sample figures, set real ones in admin

const show = (id: string, title: string, location: string, duration: string, timing: string, description: string, images: string[], price: number, childPrice: number, inclusions: string[]): DayTour =>
  ({ id, title, location, duration, timing, description, images, price, discountPrice: null, childPrice, inclusions, exclusions: skip, stops: [], published: true, kind: "show" })

const list: DayTour[] = [
  {
    id: "phi-phi", title: "Phi Phi Island boat trip", location: "Phuket", duration: "Full day (approx. 9 hrs)", timing: "7:30 AM to 5:00 PM",
    description: "A full day by speedboat to Maya Bay, Pileh Lagoon and Viking Cave, with time to swim and snorkel in clear water. Lunch is on Phi Phi Don, and you can tell us your food needs when you book and we will do our best to arrange them.",
    images: ["/images/phi-phi-1.webp", "/images/pileh-lagoon-1.webp", "/images/phi-phi-don-1.webp"], price: 4200, discountPrice: 3499, childPrice: 2800, badge: "🔥 Popular",
    inclusions: [pickup, "Speedboat transfers, a life jacket for every guest", "Snorkel mask and fins", "National park fee", "Lunch on Phi Phi Don (Veg and Jain on request)", "Fruit and drinking water"],
    exclusions: skip, published: true,
    stops: [
      p("Maya Bay", 7.6781, 98.7653, "The cliff-wrapped bay from the film The Beach. Boats stop at the pier, and you walk a short path to the sand.", ["Walk the beach", "Photos from the pier", "Look for blacktip reef sharks in the shallows"], ["/images/phi-phi-1.webp"], "45 min"),
      p("Pileh Lagoon", 7.6853, 98.7686, "A quiet green lagoon inside tall limestone walls. The water is calm, so it suits first-time swimmers.", ["Swim in the lagoon", "Snorkel over the coral", "Kayak on request"], ["/images/pileh-lagoon-1.webp"], "1 hr"),
      p("Phi Phi Don", 7.7407, 98.7784, "The main island, with a sandy neck between two bays. Lunch is here, followed by free time on the beach.", ["Lunch on the island", "Walk to the viewpoint trail", "Swim at Loh Dalum Bay"], ["/images/phi-phi-don-1.webp"], "2 hrs"),
    ],
  },
  {
    id: "james-bond", title: "James Bond Island and sea canoe", location: "Phuket", duration: "Full day (approx. 9 hrs)", timing: "8:00 AM to 5:30 PM",
    description: "Cruise through Phang Nga Bay, paddle a canoe into limestone caves and stand in front of the famous Khao Tapu rock. It is an easy day and the boat has shade all the way.",
    images: ["/images/james-bond-1.webp", "/images/james-bond-2.webp", "/images/koh-panyee-1.webp"], price: 4500, discountPrice: 3799, childPrice: 3200,
    inclusions: [pickup, "1 long-tail boat for your group", "Sea canoe with a paddler", "National park fee", "Lunch (Veg and Jain on request)", "Fruit and drinking water"],
    exclusions: skip, published: true,
    stops: [
      p("Khao Phing Kan", 8.2746, 98.5013, "The twin rocks shown in The Man with the Golden Gun. A short walkway leads to the best view of Khao Tapu.", ["Photos at the viewpoint", "Walk the island path", "Browse the souvenir stalls"], ["/images/james-bond-1.webp"], "1 hr"),
      p("Panak Island", 8.2706, 98.5469, "A limestone island with sea caves you enter by canoe. Your paddler handles the oars and you duck under the low roof.", ["Sea canoe through the caves", "Spot monkeys on the rocks", "Look up at the hanging stalactites"], ["/images/james-bond-2.webp"], "1 hr 30 min"),
      p("Koh Panyee", 8.3144, 98.5006, "A fishing village built on stilts over the water. You eat lunch here and can walk its narrow lanes.", ["Lunch over the water", "Walk through the village", "See the floating football pitch"], ["/images/koh-panyee-1.webp"], "1 hr 30 min"),
    ],
  },
  {
    id: "krabi-four-islands", title: "Krabi 4 islands by long-tail", location: "Krabi", duration: "Full day (approx. 7 hrs)", timing: "8:30 AM to 4:00 PM",
    description: "Hop between Koh Poda, Chicken Island, Tup Island and Phra Nang Cave Beach. At low tide you can walk across the sandbar. A good first day in Krabi, and easy with children.",
    images: ["/images/krabi-1.webp", "/images/pkg-krabi-2.webp", "/images/hero-krabi-2.webp"], price: 2800, discountPrice: 2299, childPrice: 2100,
    inclusions: [pickup, "1 long-tail boat for your group", "Snorkel mask and fins", "Lunch on the beach (Veg and Jain on request)", "Fruit and drinking water"],
    exclusions: ["National park fee (about 400 baht per person)", ...skip], published: true,
    stops: [
      p("Koh Poda", 7.9806, 98.8396, "A white-sand island with shallow turquoise water. Lunch is served under the trees.", ["Swim and snorkel", "Beach lunch", "Walk the sand"], ["/images/krabi-1.webp"], "2 hrs"),
      p("Chicken Island", 7.9553, 98.8486, "Named for the rock that looks like a chicken's head. The reef around it is full of small fish.", ["Snorkel the reef", "Photos from the boat"], ["/images/pkg-krabi-2.webp"], "45 min"),
      p("Phra Nang Cave Beach", 8.0072, 98.8386, "A beach under tall cliffs with a small cave shrine. You reach it only by boat.", ["Visit the cave shrine", "Swim at the beach", "Look up at the climbers on the cliff"], ["/images/hero-krabi-2.webp"], "1 hr 30 min"),
    ],
  },
  {
    id: "bangkok-temples", title: "Grand Palace and Wat Arun", location: "Bangkok", duration: "Full day (approx. 7 hrs)", timing: "8:00 AM to 3:00 PM",
    description: "See the Emerald Buddha, the Reclining Buddha at Wat Pho, and cross the Chao Phraya by boat to Wat Arun. Your guide keeps the day short on walking and long on stories.",
    images: ["/images/bangkok-1.webp", "/images/pkg-bangkok-1.webp", "/images/bangkok-2.webp"], price: 2600, discountPrice: 2199, childPrice: 1900,
    inclusions: [pickup, "Entry to 3 temples", "River ferry across the Chao Phraya", guide, "Cold towel and drinking water"],
    exclusions: ["Lunch (we suggest pure Veg spots near Wat Pho)", ...skip], published: true,
    stops: [
      p("Grand Palace", 13.75, 100.4913, "The royal palace, home to the Emerald Buddha. Dress is strict, so wear covered shoulders and knees. We can lend a wrap at the gate.", ["See the Emerald Buddha", "Walk the palace courtyards", "Hear the story of the royal family"], ["/images/bangkok-1.webp"], "2 hrs"),
      p("Wat Pho", 13.7465, 100.4927, "Home to the 46 metre Reclining Buddha, covered in gold leaf, with mother-of-pearl feet.", ["See the Reclining Buddha", "Drop a coin in each of the 108 bowls", "Try a short foot massage nearby"], ["/images/pkg-bangkok-1.webp"], "1 hr"),
      p("Wat Arun", 13.7437, 100.4888, "The Temple of Dawn, tiled in porcelain and best seen from the river. You can climb the steep steps for the view.", ["Climb the central tower", "Photos from the river", "Cross by ferry"], ["/images/bangkok-2.webp"], "1 hr"),
    ],
  },
  {
    id: "floating-market", title: "Damnoen Saduak floating market", location: "Bangkok", duration: "Full day (approx. 7 hrs)", timing: "6:30 AM to 1:30 PM",
    description: "Glide through the canals in a paddle boat, buy mango sticky rice from the vendors and watch the train pass through Maeklong market. We leave early to beat the heat and the crowds.",
    images: ["/images/market-1.webp", "/images/maeklong-1.webp", "/images/market-2.webp"], price: 2400, discountPrice: 1999, childPrice: null,
    inclusions: [pickup, "1 paddle boat ride on the canal", "1 water bottle for each guest"],
    exclusions: ["Lunch and street food", ...skip], published: true,
    stops: [
      p("Damnoen Saduak Floating Market", 13.5185, 99.9583, "Rows of wooden boats selling fruit, noodles and souvenirs. Most vendors are happy to bargain.", ["Paddle boat ride", "Taste mango sticky rice", "Try fresh coconut ice cream"], ["/images/market-1.webp"], "2 hrs"),
      p("Maeklong Railway Market", 13.4079, 99.9993, "A market built beside the train tracks. The awnings fold back when the train comes through, and open again after.", ["Watch the train pass", "Walk through the stalls", "Photos from the platform"], ["/images/maeklong-1.webp"], "1 hr"),
    ],
  },
  {
    id: "elephant-sanctuary", title: "Elephant sanctuary half day", location: "Chiang Mai", duration: "Half day (approx. 5 hrs)", timing: "8:00 AM to 1:00 PM",
    description: "Feed rescued elephants, walk beside them through the forest and watch them bathe in the river. No riding and no shows. The day is gentle enough for grandparents and children.",
    images: ["/images/elephant-1.webp", "/images/elephant-2.webp"], price: 3900, discountPrice: 3499, childPrice: 3000,
    inclusions: [pickup, "Sanctuary entry", "2 baskets of fruit for feeding", "1 change of clothes for the river", "Veg lunch at the sanctuary"],
    exclusions: skip, published: true,
    stops: [
      p("Mae Taeng valley", 19.1226, 98.9411, "A small sanctuary in the hills north of Chiang Mai, where the herd is cared for by their own mahouts.", ["Feed bananas and sugarcane", "Walk with the herd", "Learn each elephant's story"], ["/images/elephant-1.webp"], "2 hrs"),
      p("Mae Taeng river", 19.1331, 98.9464, "The herd bathes here every morning. You stand in the shallows and help scrub them with water.", ["Help with the mud bath", "Splash in the river", "Photos from the bank"], ["/images/elephant-2.webp"], "1 hr"),
    ],
  },
  {
    id: "doi-suthep", title: "Doi Suthep temple evening", location: "Chiang Mai", duration: "Half day (approx. 4 hrs)", timing: "3:30 PM to 7:30 PM",
    description: "Ride up the mountain to Chiang Mai's golden temple, see the sun set over the city and stay for the evening chanting. A calm, short evening that leaves your day free.",
    images: ["/images/doi-suthep-1.webp", "/images/doi-suthep-2.webp"], price: 1800, discountPrice: null, childPrice: null,
    inclusions: [pickup, "Temple entry", "Tram fare up to the temple steps", guide],
    exclusions: ["Dinner", ...skip], published: true,
    stops: [
      p("Wat Phra That Doi Suthep", 18.8049, 98.9216, "A golden chedi high on the mountain, reached by 306 steps or a short tram ride. Monks chant at sunset.", ["Walk around the chedi", "Ring the temple bells", "Hear the evening chanting"], ["/images/doi-suthep-1.webp"], "1 hr 30 min"),
      p("Doi Suthep viewpoint", 18.8031, 98.9208, "A terrace on the temple wall looking out over Chiang Mai. The city lights come on as the sun goes.", ["Sunset over the city", "Photos from the terrace"], ["/images/doi-suthep-2.webp"], "45 min"),
    ],
  },
  // Sample shows until the client sends the final list, prices and photos.
  show("dolphin-show", "Dolphin show", "Phuket", "2 hrs", "Shows at 11:00 AM, 2:00 PM and 5:00 PM", "A 45-minute show with dolphins and seals at an indoor arena, good for young children and grandparents alike. Hotel transfer is included.", ["/images/show-dolphin-1.webp"], 1900, 1400, ["Hotel pickup and drop", "Regular seat ticket"]),
  show("cultural-show", "Thai cultural show with dinner", "Phuket", "4 hrs", "5:30 PM to 9:30 PM", "An evening of Thai dance, costumes and stage effects, with a buffet dinner before the show. Veg and Jain food is available on request.", ["/images/show-cultural-1.webp", "/images/show-cultural-2.webp", "/images/show-cultural-3.webp"], 2800, 2100, ["Hotel pickup and drop", "Show ticket", "Buffet dinner (Veg and Jain on request)"]),
  show("muay-thai", "Muay Thai boxing night", "Phuket", "3 hrs", "9:00 PM to midnight", "A night of live Thai boxing at a stadium in Patong, with several bouts from local and visiting fighters.", ["/images/show-muaythai-1.webp"], 2400, 1800, ["Hotel pickup and drop", "Stadium seat ticket"]),
]

export const seedTours: DayTour[] = list.map((t) => ({
  ...(t.kind === "show" ? {} : boat.has(t.id) ? { bring: bringBoat, advisories: adviseBoat } : { bring: bringCity, advisories: adviseCity }),
  ...(booked[t.id] ? { booked: booked[t.id] } : {}),
  ...t,
}))
