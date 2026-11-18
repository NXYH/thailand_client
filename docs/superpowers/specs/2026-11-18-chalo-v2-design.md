# Chalo Thailand v2: design

Date: 2026-11-18. Status: draft for approval.

**This phase is a client demo**, not a public launch. It is built fully on local browser storage, then connected to Supabase (data and Auth) before going live. The sample content is realistic, but the client replaces it.

## Why

The client signed on and grew from day tours only into **day tours, multi-day packages and fleet (car hire)**. They want a new look inspired by kairalitrails.com, especially its footer, plus copy written in that site's style. They also want an admin panel where staff manage everything. (seaskyleisure.com, the content reference, now redirects to kairalitrails.com, so one site sets both the look and the copy.)

Success means a customer can browse any product, see where it goes (a timeline and a map), pick their options, and send a complete quote request on WhatsApp in under a minute. The owner and staff must be able to change everything without a developer.

## Goals

1. Rebrand with white as the primary colour and **#106482** as the accent, keeping the **Chalo Thailand** brand. Use Kairali's ideas without copying them.
2. Three product types, each with a list page, a detail page and a WhatsApp quote form.
3. Show where every day tour and package goes as an itinerary: a route-dot strip, a numbered vertical timeline with expandable rows, and an interactive map.
4. Testimonials and blogs.
5. An admin panel for day tours, packages, fleet, testimonials, blogs, contact info and staff, styled like the public site.
6. Realistic sample content written in the reference voice.

## Non-goals (for now)

- **Real backend.** Supabase is the target, but this phase keeps everything stored locally in the browser. All reads and writes go through one data module so the switch later is a single swap.
- Online payment, availability calendars, and fixed-date "bundles" with flights.
- Multiple languages. INR is the only currency.

## Anti-goals (a failure even if it works)

- A near-copy of Kairali: same layout, same illustrations, their copy.
- Placeholder stats like "0+" or "0.0/5" showing on the live site.
- Admin that looks like a different product from the public site.
- A quote message that arrives without the details staff need, or that needs a follow-up question to make sense.

## Constraints

- Next.js 16.4 App Router, React 19, Tailwind 4 and shadcn/base-ui, as the project uses now. Read `node_modules/next/dist/docs/` before writing Next code (see AGENTS.md).
- The existing pattern stays: `lib/store.ts` `persisted()` with `use/get/set`, and components touch only that.
- **My call:** move persistence from localStorage to **IndexedDB**. Galleries for every place and blog images would overflow localStorage's ~5 MB within a few products. Keep the same `use/get/set` surface, and keep downscaling images on upload (`lib/image.ts`).
- Admin edits are visible only in the same browser until Supabase is in. This is acceptable for this phase.
- Must work from 390px phones up to 1440px desktop.

## Look and feel

Taken from Kairali and adapted. Reference screenshots: `/private/tmp/claude-501/-Users-nxhyn-codes-demo-thailand-client/15bd7d4a-e109-4656-b9f1-9f573d079c73/scratchpad/kairali/` (home, nav, footer and detail page, at 1440 and 390 px). These are for inspiration only; do not copy assets or layouts one-to-one.

- **Palette:** white background, ink text, accent **#106482** for buttons, links, timeline and footer, with tints of the accent (about 4–10%) for card fills. WhatsApp green appears only on WhatsApp buttons. Replace `--primary` and the related tokens in `app/globals.css`.
- **Type:** a condensed display font (Bebas Neue or Anton, via `next/font`) for section headings. Each heading has a short vertical accent bar and a one-line plain-English subhead underneath. Poppins is the body font. Small labels are uppercase with wide letter-spacing.
- **Header:** transparent over the hero, turning white with a shadow on scroll. Desktop shows the nav and an outline "Contact" button. Mobile opens a right-side drawer with a photo header, quick links for Day tours, Packages and Fleet, and a sticky call/WhatsApp row at the bottom.
- **Floating pill:** "Planning a trip?" with a WhatsApp button, bottom centre, on every public page.
- **Cards:** 16px radius and a hairline border, lifting on hover. A badge pill sits over the image. The price reads "Starting from ₹X / person", with a struck-through original price when discounted. Each card pairs a filled "View details" button with an outline "Enquire" (WhatsApp) button.
- **Footer (signature piece):**
  - An animated SVG shoreline along the top edge (sand, then white surf, then sea in the accent colour) with slowly drifting waves. A faint **longtail boat** sits on the waterline.
  - A solid #106482 body that lightens slightly towards the bottom.
  - Contents, top to bottom:
    - logo, tagline, short blurb and a trust badge on a white tile (TAT licence number, editable)
    - Explore and Policies link columns
    - a divider, then "Get in touch": visit, call and email, each with a round icon chip
    - a giant faint "CHALO THAILAND" watermark
    - copyright and round outline social buttons
  - On mobile, everything stacks in one column.
  - Honour `prefers-reduced-motion`.
- **Motion:** card hover-lift, accordion slide, wave drift, nav fade, and reveal-on-scroll (the existing `components/reveal.tsx`). No marquee.

## Copy style

Takes over from the content-reference findings.

- The voice is warm and plain: "we" talking to "you". Corporate words ("curated", "seamless") appear only on the About page.
- Every section gets a 2–4 word title plus a one-line promise ("Exactly what your price covers", "What each day looks like, start to finish").
- Product hero: duration as **"5D / 4N"** (always in that order) or "Full day (approx. 8 hrs)", the name, a bullet route line ("Phuket • Patong • Phi Phi"), "Starting from ₹X / person", and theme tags.
- Inclusions and exclusions are noun phrases with numbers. Exclusions always end with "Anything not mentioned under inclusions". GST and TCS are stated openly.
- Every package card shows "Flight not included" (or included).
- CTAs are 1–3 words. Every detail page ends with a "Ready to book?" panel.
- 🔥 appears only as a badge. Exclamation marks appear only in FAQs. Everything is proofread.
- Sample content to write:
  - about 6 day tours (Phuket, Krabi and Bangkok; reuse the current ones)
  - about 4 packages (e.g. Phuket 5D/4N, Phuket + Krabi 6D/5N, Bangkok + Pattaya 5D/4N, Grand Thailand 8D/7N)
  - about 6 vehicles
  - 6 testimonials
  - 3 blogs

## Products

### Shared itinerary component

Used by day tours (stops) and packages (days).

- **Route strip:** a horizontal chain of accent dots joined by lines, with a place name under each dot. On mobile it wraps into a snake pattern.
- **Map:** Leaflet with OpenStreetMap tiles. It needs no API key. Numbered pins match the timeline numbers, and a polyline joins them in order. The map sits beside the timeline on desktop (sticky) and above it on mobile. Clicking a pin opens that row.
- **Timeline:** numbered circles on a vertical accent line. The open row's circle is filled. Each row is an accordion card (accent at 4% fill) showing a small "DAY 2" / "STOP 2" label, a bold title and a chevron. When expanded it shows:
  - a description
  - activity bullets
  - a photo gallery (grid, single column on mobile, tap to enlarge)
  - chips for duration, meals and overnight/hotel
- Each place stores latitude and longitude. **In admin**, staff type a place name and pick from search results (OpenStreetMap Nominatim, debounced, at most 1 request per second), or paste coordinates.

### Day tours

- Fields:
  - title, location
  - duration text and timing
  - description
  - images
  - price and discount price (per person)
  - inclusions and exclusions
  - badge (optional, e.g. "🔥 Popular")
  - stops (as the itinerary place shape)
  - published flag
- List page `/tours`: filter by location.
- Detail page `/tours/[id]` (new; today details live in a sheet):
  1. hero gallery
  2. route line
  3. overview
  4. itinerary
  5. inclusions and exclusions
  6. quote form
  7. "Ready to book?" panel
- **Trip cart stays.** Customers can add several day tours and send one WhatsApp message (current `trip-sheet.tsx` flow).
- **Quote form**, the same fields whether sent from the cart or the detail page:
  - name, mobile, email
  - travel date
  - adults and children
  - hotel/pickup location
  - special requests
- The WhatsApp message lists each tour, its price × adults/children, and an estimated total. Children pay the adult price unless the tour has a child price set (optional field). **My call.**

### Packages

- Fields:
  - title, duration (days and nights)
  - route line (derived from day places)
  - themes/tags
  - description
  - hero images
  - flight included (yes/no)
  - **price tiers by hotel star level** (e.g. 3★ / 4★ / 5★; a package offers 1 or more). Each tier holds age prices for **Adult 12+, Child 5–11, Toddler 2–4, Infant 0–1**, each with an optional discount price. The discount is the *sale price*, the same as day tours' `discountPrice`, shown with the original struck through. The card's "Starting from" uses the cheapest tier's adult sale price.
  - inclusions and exclusions
  - payment policy (text, editable, sample "70% at booking · 30% 15 days before travel")
  - badge
  - published flag
- **Days:** each day has a number, title, summary, meals and an overnight stay. A day holds a list of **places**. Each place has:
  - name and coordinates
  - description
  - activity bullets
  - duration
  - a photo gallery
- **Hotels ("Where you'll stay"):** name, stars, city, nights, amenities and a photo. Each hotel belongs to a price tier by its star level. With several tiers, tier pills (3★ / 4★ / 5★) switch the hotel list *and* the price table together.
- **Add-ons:** each has a type (Activity, Hotel or Service), name, description, photo, a "from ₹X" price per adult and per child, and a `perPerson` flag.
  - Per person: adults pay the adult price, children and toddlers pay the child price, and infants are free.
  - Not per person (e.g. a private transfer): priced once per booking.
  - These are my calls.
- Detail page `/packages/[id]`, in order:
  1. hero (large image plus 2×2 grid, duration, name, route, price, tags, flight flag)
  2. itinerary (days, each listing its places as expandable sub-rows with galleries)
  3. inclusions and exclusions (two columns, ✓ / ✕)
  4. where you'll stay
  5. optional add-ons
  6. price by age group (for the selected tier)
  7. payment policy
  8. quote form
  9. "Ready to book?" panel
- **Quote form:**
  - name, mobile, email
  - travel date
  - counts per age group
  - hotel tier (defaults to the one selected on the page, shown only when there are several)
  - **tickable add-ons with prices**
  - special requests
- The WhatsApp message lists the package and tier, the age counts × prices, the ticked add-ons with their cost, and an **estimated total**. It is labelled "estimate, final quote on WhatsApp" because add-ons are "from" prices.

### Fleet

- Fields: name, type (Sedan/SUV/Van/Minibus/Coach), **seats (capacity)**, luggage bags, photos, features (AC, driver, etc.), "from ₹X / day", published flag.
- Page `/fleet`: the quote form sits at the top or side, with the vehicle grid below it.
  - Form fields: name, mobile, email, **number of people**, boarding point, drop-off point, number of days, travel date.
  - As soon as the number of people is entered, the grid shows only vehicles with `seats >= people`.
  - Each card has a "Get quote on WhatsApp" button that sends the form plus that vehicle. The form is validated first, and if fields are missing it scrolls to them.
  - If no vehicle fits, show "Need a bigger group? Message us" with a WhatsApp link.
- No detail page: each card has an image carousel and specs, which is enough. **My call.**

### WhatsApp

- There are three numbers in admin Contact info: **day tours, packages, fleet**. The floating pill and the footer use the packages number as the "general" one. **My call**, and it can be changed in admin.
- Mobile validation stays as in the current code (`lib/booking.ts`). Message building lives in pure functions with a small `node --test` check per product type, extending `lib/booking.test.ts`.

## Testimonials, blogs, other pages

- **Testimonials:**
  - Admin-managed only. Remove visitor review posting (`review-form.tsx`).
  - Each testimonial has a name, city, product, quote, rating and an optional photo.
  - The third-party ratings block (Google/TripAdvisor, `listings`) stays and is edited in admin. Its "Sample" label stays until a real number is entered.
  - Testimonials are shown on the home page and on `/reviews`.
- **Blogs:**
  - `/blog` lists posts as cards, with a category filter.
  - `/blog/[slug]` shows a post: cover image, title, category, date, read time, rich body, and up to 3 related products, which staff pick in the editor (`related: {kind, id}[]`).
  - Admin uses a rich editor (**Tiptap**, my call: headings, bold/italic, lists, links, quotes, inline images). Posts are stored as HTML and sanitised on render.
- **Home page, in order:**
  1. hero
  2. three product tiles (Day tours, Packages, Fleet)
  3. featured packages
  4. popular day tours
  5. fleet teaser
  6. "Why choose us" (3 tinted cards: travellers served, average rating, years running). The numbers are set in admin Contact info, and a card is hidden while its number is empty.
  7. testimonials
  8. latest blogs
  9. FAQ
- About and Contact stay, re-skinned, with Seasky-style copy.
- **Policy pages** (`/privacy`, `/terms`, `/cancellation`) are linked from the footer's Policies column. Their bodies are rich text, edited in admin under Contact info with the same Tiptap editor. Sample text is supplied.

## Admin

- `/admin`, using the same tokens, fonts, cards and buttons as the public site. A left sidebar on desktop and a drawer on mobile. The sections are:
  - Day tours, Packages, Fleet, Testimonials, Blogs, Contact info and brand, and Staff
  - **Contact info and brand** covers: company name, tagline, logo upload, about blurb, address, phone, email, hours, the three WhatsApp numbers, socials, TAT licence number, "Why choose us" numbers, rating listings, and policy pages. Colours are *not* editable (they stay fixed tokens).
  - each list has search, edit, duplicate, delete (with confirm) and publish/unpublish
- **Package editor:** tabs for Basics, Days and places, Hotels, Add-ons, Pricing, and Policy. Days and places can be reordered with up/down buttons (no drag library, my call). Each place has the place search and a mini map preview.
- **Staff:**
  - The first visit sets up an **owner** account.
  - The owner adds staff (name, email, password) and ticks which sections each one can manage, from the list above.
  - Staff see only the sections they are allowed.
  - Only the owner sees Staff and can reset passwords.
- **Security note:** this stays demo-grade until Supabase Auth is in, because it is client-side only and passwords are hashed with Web Crypto SHA-256. The admin shows a small "Demo login" notice. In Supabase, permissions become row-level security policies.

## Data model sketch

```ts
type Place = { id; name; lat; lng; description; activities: string[]; duration?: string; images: string[] }
type DayTour = { id; title; location; duration; timing; description; images; price; discountPrice|null; childPrice?|null; inclusions; exclusions; badge?; stops: Place[]; published }
type Age = "adult"|"child"|"toddler"|"infant"
type Tier = { stars: 3|4|5; prices: Record<Age, { price; discountPrice|null }> }
type Hotel = { id; name; stars; city; nights; amenities: string[]; image }
type Addon = { id; type: "Activity"|"Hotel"|"Service"; name; description; image; adult; child; perPerson: boolean }
type Package = { id; title; days: { n; title; summary; meals?; overnight?; places: Place[] }[]; nights; themes; description; images; flightIncluded; tiers: Tier[]; inclusions; exclusions; hotels: Hotel[]; addons: Addon[]; paymentPolicy; badge?; published }
type Vehicle = { id; name; type; seats; bags; images; features; pricePerDay; published }
type Blog = { id; slug; title; category; cover; html; date; related: { kind: "tour"|"package"|"vehicle"; id }[]; published }
type Testimonial = { id; name; city; product; quote; rating; photo?; published }
type Staff = { id; name; email; passHash; role: "owner"|"staff"; sections: Section[] }
type Contact = { company fields…, logo?, whatsapp: { tours; packages; fleet }, phone, socials, tatLicence, stats: { travellers?; rating?; years? }, listings: Listing[], policies: { privacy; terms; cancellation } }
```

Each collection gets its own store key, so a save rewrites only that collection.

## Left to the builder

- File layout, component split, and the exact display font from the two options.
- The longtail boat SVG artwork and the wave animation details.
- Sample copy wording (follow the copy style above), and image sources for new sample content. Keep the existing `/public/images` and add free-licence photos.
- How old saved demo data migrates. It is fine to reset to the new seed data.
