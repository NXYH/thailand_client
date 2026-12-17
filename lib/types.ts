export type Age = "adult" | "child" | "toddler" | "infant"
export const AGES: { key: Age; label: string }[] = [
  { key: "adult", label: "Adult 12+" },
  { key: "child", label: "Child 5–11" },
  { key: "toddler", label: "Toddler 2–4" },
  { key: "infant", label: "Infant 0–1" },
]

export type Place = { id: string; name: string; lat: number; lng: number; description: string; activities: string[]; duration?: string; images: string[] }
/** Optional, so tours and packages saved before these existed still load. `booked` is free text, e.g. "500+". */
export type Extras = { bring?: string[]; advisories?: string[]; booked?: string }
export type DayTour = { id: string; title: string; location: string; duration: string; timing: string; description: string; images: string[]; price: number; discountPrice: number | null; childPrice: number | null; inclusions: string[]; exclusions: string[]; badge?: string; stops: Place[]; published: boolean } & Extras & { kind?: "show" }
export type Day = { n: number; title: string; summary: string; meals?: string; overnight?: string; places: Place[] }
export type AgePrice = { price: number; discountPrice: number | null }
export type Tier = { stars: 3 | 4 | 5; prices: Record<Age, AgePrice> }
export type Hotel = { id: string; name: string; stars: 3 | 4 | 5; city: string; nights: number; amenities: string[]; image: string; images?: string[] }
export type Addon = { id: string; type: "Activity" | "Hotel" | "Service"; name: string; description: string; image: string; adult: number; child: number; perPerson: boolean }
export type Package = { id: string; title: string; days: Day[]; nights: number; themes: string[]; description: string; images: string[]; flightIncluded: boolean; tiers: Tier[]; inclusions: string[]; exclusions: string[]; hotels: Hotel[]; addons: Addon[]; paymentPolicy: string; badge?: string; published: boolean } & Extras
export type Vehicle = { id: string; name: string; type: "Sedan" | "SUV" | "Van" | "Minibus" | "Coach"; seats: number; bags: number; images: string[]; features: string[]; pricePerDay: number; published: boolean }
export type Related = { kind: "tour" | "package" | "vehicle"; id: string }
export type Blog = { id: string; slug: string; title: string; category: string; cover: string; excerpt: string; html: string; date: string; related: Related[]; published: boolean }
export type Testimonial = { id: string; name: string; city: string; product: string; quote: string; rating: number; photo?: string; published: boolean }
export type Listing = { name: string; rating: number | null; url: string; sample: boolean }
export type Contact = { name: string; tagline: string; logo?: string; about: string; address: string; phone: string; email: string; hours: string; whatsapp: { tours: string; packages: string; fleet: string }; socials: { instagram: string; facebook: string; youtube: string }; tatLicence: string; gstPercent: number; stats: { travellers: number | null; rating: number | null; years: number | null }; listings: Listing[]; policies: { privacy: string; terms: string; cancellation: string } }
export type Service = "airport" | "hotel" | "driver"
export type VehicleClass = "sedan" | "suv" | "van" | "premium"
/** Fixed transfer prices. `rates` is keyed by `${service}|${zone}`; a missing or 0 price shows as "price on request". */
export type Transfers = { zones: string[]; rates: Record<string, Partial<Record<VehicleClass, number>>> }
export type Line = { label: string; detail?: string; amount: number }
export type Quote = { code: string; date: string; title: string; who: { name: string; mobile: string; email: string }; details: [string, string][]; lines: Line[]; gstPercent: number; phone: string }
export type Section = "tours" | "packages" | "fleet" | "testimonials" | "blogs" | "contact"
export type Staff = { id: string; name: string; email: string; passHash: string; role: "owner" | "staff"; sections: Section[] }
