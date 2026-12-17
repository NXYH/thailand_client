# Indiago: client review round 2, development plan

**Source:** "IndiaGo Client Meeting – Required Changes and Open Decisions" (meeting of 8 Dec 2026).
**Branch:** `feat/v2`. **Written:** 17 Dec 2026.

This is a phase plan with a file map. Each phase gets its own task-by-task plan once the decisions that block it are answered.

## 1. Read this first

### 1.1 Several "requirements" are probably the client reading our own demo aloud

The minutes say the transcript is heavily garbled. Several items match text that is already on the site word for word, so they are likely the presenter walking through existing screens, not new asks. Confirm these before building anything for them.

| Minutes say | Already in the demo |
|---|---|
| A caption such as "ready to go" | Packages page title: "Thailand holidays, ready to go" (`components/packages.tsx:36`) |
| "15-minute air experience" (Gemini: helicopter) | Parasailing add-on description: "15 minutes in the air over Patong Bay" (`lib/seed/packages.ts:56`). Not a helicopter. |
| Fantasy show, parasailing add-ons | Both are seeded add-ons (`lib/seed/packages.ts:56-57`) |
| "Hotel or pick-up area", vegetarian meals, birthday celebrations | Quote form label "Hotel or pickup area" and notes placeholder "Vegetarian or Jain meals, a birthday..." (`components/trip-quote-form.tsx:37,51`) |
| GST shown extra | Package exclusions already say "5% GST and 2% TCS on the package price" (`lib/seed/packages.ts:19`) |
| Pick-up point, drop-off point, travel date, people | All in the fleet form today (`components/fleet.tsx`) |

### 1.2 What already exists, so needs polish and not a build

- Inclusions and exclusions on tours and packages (`Covered` in `components/tours.tsx:71`).
- Child price: tours have `childPrice`; packages have a price-by-age table. It is used in totals but never shown on a tour page.
- Itinerary map with a pin per stop (Leaflet and OpenStreetMap, `components/itinerary-map-raw.tsx`), plus a straight route strip on desktop.
- Multi-select add-ons with name, description and price (`components/package-quote-form.tsx:52`).
- Hotel selection by star tier, with hotel photo cards (`components/packages.tsx:146`).
- Multiple images per product with a cross-fade slideshow. On desktop, cards only animate on hover (`hoverPlay` in `components/kit.tsx:59`), which is why they read as static in the demo.
- "Book just this tour" button, but only in the desktop sidebar. The mobile bar has "Add to trip" only (`components/tours.tsx:143`).

### 1.3 Three things in the minutes need a backend, which the demo does not have

All data lives in the visitor's browser (IndexedDB, `lib/store.ts`), and the admin login is checked in the browser too. That is fine for a demo and blocks the following:

- "Real data rather than dummy data" and one admin for web and mobile. Admin edits currently reach only the browser that made them.
- **Hotel contract prices.** Anything in the current store ships to every visitor. Contract (cost) rates must never be added to it. They wait for the backend, behind staff-only access.
- Official quote codes, automatic "booked X times" counts, WhatsApp automation and the CRM.

`lib/store.ts` was written to be swapped out (components only call `use/get/set/ready/useReady`), so this is a contained change.

## 2. Phases

| Phase | What | Needs from client | Size |
|---|---|---|---|
| A | Front-end round on the current demo. This is the build that goes back for review. | Decisions 1, 2, 10 (defaults below if no answer) | about 2 weeks |
| B | Backend: real data, real admin login, contract prices, seasons, quote codes, auto counts | Decisions 5, 6, 7, 9 and the rate sheets | about 2 to 3 weeks |
| C | WhatsApp automation and CRM | Decisions 3, 4, a WhatsApp Business number, Meta verification | separate estimate |

Sizes are rough and assume one developer.

## 3. Phase A: front-end round (next review build)

Order is by client priority (design first, per the brief) and by dependency.

### A1. Performance: measure, then fix (S)

Do this first; it colours every other impression.

1. **Check hosting first.** If the review link runs on a free tier that sleeps, the "slow initial load" is a cold start of 30 seconds or more and no code change fixes it. Confirm where the client opened the site.
2. Images are the code-side cause: `public/images` is 15 MB, hero photos are 2000 px JPEGs of 350 to 430 KB, and every one of the 19 `<img>` sites is a raw tag with no resizing.
   - `components/home.tsx:66`: the hero `Slideshow` is `eager`, so all hero photos download before first paint. Load slide 1 with `fetchPriority="high"`, the rest lazily.
   - Move `components/slideshow.tsx`, `components/gallery.tsx`, `components/kit.tsx` (ProductCard) to `next/image` for `/images/*` paths. Admin uploads are data URLs and stay as `<img>`. Read `node_modules/next/dist/docs/` for the image API in this Next version first.
3. Record Lighthouse mobile before and after, and put both numbers in the review notes.

### A2. Theme: cream day theme and dark blue option (M)

Default until decision 1 is answered: **cream is the default, dark blue is a user toggle, the choice is remembered.** Both stay inside the locked palette: cream is `--sand` (#fcf6e8), dark blue is `--ink` (#10263a) and `--deep` (#0b3f54).

| File | Change |
|---|---|
| `app/globals.css` | `:root` background from `#fff` to cream. Add a `.dark` token block (the `dark` variant is declared on line 5 but has no tokens). Make `--shadow-card` and `--shadow-lift` theme-aware. |
| `app/layout.tsx` | Set the theme class before paint (inline script reading `localStorage`, falling back to `prefers-color-scheme`). `themeColor` per theme. |
| `components/site-shell.tsx` | Theme toggle in the header and in the mobile menu. |
| `components/kit.tsx` | `surface` becomes translucent (`bg-card/70` with `backdrop-blur`) for the "transparent backgrounds" ask. |
| 13 hard-coded `bg-white` in `site-shell`, `tours`, `packages`, `footer`, `slideshow`, `home`, `trip-sheet` | Replace with tokens (`bg-background`, `bg-card`). |
| `components/itinerary-map-raw.tsx:15,34` | Pin and route colours are hex strings; read them from CSS variables. |

Check every public page in both themes at 390 px and desktop. Contrast must stay AA in both.

### A3. Motion on images (S)

- `components/kit.tsx:59`: cards auto-play (the per-card jitter in `slideshow.tsx:8` already stops them flipping together) with the slow `zoom` drift. Hover speeds them up as now.
- `components/gallery.tsx` `Mosaic`: the lead tile becomes a `Slideshow` over all photos; the other tiles stay as they are.
- `components/packages.tsx:57` `AddonCard`: same card motion as products (image drift, lift, staggered reveal).
- Reduced motion keeps everything still, as today.

### A4. "Book this tour" everywhere (S)

- `components/tours.tsx:136`: rename to "Book this tour".
- `components/tours.tsx:143`: the mobile bottom bar gets "Book this tour" as the primary button, "Add to trip" as the secondary.
- `components/tours.tsx:37` and `components/home.tsx:128`: tour cards get a "Book this tour" button beside "Add".
- The "ready to go" caption: confirm first (see 1.1).

### A5. Tour and package page content (M)

| Ask | Change | Files |
|---|---|---|
| Child price visible | Show "Adult ₹X · Child ₹Y" in the sidebar, mobile bar and price area. Data exists. | `components/kit.tsx` (`PriceTag`), `components/tours.tsx` |
| What to bring and know before you go, with health advisories | New fields `bring: string[]` and `advisories: string[]` on `DayTour` and `Package`. New section under "What's covered". Advisories (heart, spine, pregnancy) get a warning style. | `lib/types.ts`, `components/tours.tsx`, `components/packages.tsx`, `components/admin/tours.tsx`, `components/admin/packages.tsx` (two `ListField`s each), `lib/seed/tours.ts`, `lib/seed/packages.ts` |
| Curved horizontal route, stops one by one | Rebuild `RouteStrip` as an SVG curve whose stops draw in sequence on scroll. Show it on mobile too, scrolling sideways (it is `hidden sm:block` today). | `components/itinerary.tsx:42` |
| Google Maps | Add an "Open in Google Maps" link on every stop (a plain URL built from the stop's coordinates; no key, no cost). Keep the Leaflet map for now. See decision 11 for a full Google map. | `components/itinerary.tsx` (`Body`), `lib/geo.ts` |
| Add-on shows (dolphin, cultural, boxing) | Treat shows as day tours with `kind: "show"`, and render an "Add a show" rail on tour and package pages using the existing `ProductCard` and `AddToTrip`. They join the trip cart and the quote with no new pricing code. | `lib/types.ts`, `components/tours.tsx`, `components/admin/tours.tsx`, `lib/seed/tours.ts` |

Store keys in `lib/store.ts` are bumped for tours and packages so the new seed fields load.

### A6. Popularity and social proof (S)

- `lib/types.ts`: `booked?: string` on `DayTour` and `Package` (free text, so "500+" works). "Most popular" already exists as `badge`.
- `components/kit.tsx` `ProductCard` and both detail pages: "Booked 500+ times".
- `components/admin/tours.tsx`, `components/admin/packages.tsx`: one text field each.
- Automatic counting arrives with Phase B (it needs stored quotes). The manual value then becomes an override.
- Tell the client: the manual number should be a figure they can stand behind. An invented booking count is a misleading claim to customers.

### A7. Hotel selection (M)

| File | Change |
|---|---|
| `lib/types.ts` | `Hotel.image` becomes `images: string[]`; add `lat`, `lng`. |
| `components/packages.tsx:146` | Hotel cards become selectable per city, with a photo slideshow and an "Open in Google Maps" link. First option in each city is "Any N★ hotel, best available". |
| `components/package-quote-form.tsx`, `lib/quote.ts` | `PackageForm.hotels` (city to hotel id or "any"); the choice appears in `packageMessage`. |
| `components/admin/packages.tsx` (Hotels tab) | Multiple photos, map pin (reuse the pin picker from `components/admin/place-field.tsx`). |
| Copy | "If your hotel is full we will offer a similar N★ hotel in the same city, and confirm with you first." Wording follows decision 5. |

Live availability is not in scope: nobody in the meeting named a source for it. Staff confirm by hand.

### A8. Quote: "Your quote is ready" page and PDF (M)

- `lib/quote.ts`: one `quoteLines()` function that returns the itemised rows, subtotal, GST line and total. The page, the PDF and the WhatsApp message all read from it, so they cannot disagree. The three existing message builders are refactored onto it. Tests added in `lib/quote.test.ts` (GST rounding, free age bands, empty add-ons).
- `lib/types.ts`, `components/admin/contact.tsx`: `gstPercent` setting. Default 5 until decision 10. Always a separate line; totals elsewhere on the site say "+ GST".
- New `app/(site)/quote/[code]/page.tsx` and `components/quote-ready.tsx`: heading "Your quote is ready", quote code, itemised table, total, "Download PDF", "Send on WhatsApp".
- PDF: a print stylesheet and the browser's own "Save as PDF". No PDF library. Upgrade to a server-made PDF in Phase B if the client wants a one-tap file.
- Quote code in Phase A is generated in the browser (for example `IG-261217-7K3F`) and the quote is saved only on that device. It becomes official, sequential and visible to staff in Phase B. Say this plainly in the review notes.
- `components/trip-quote-form.tsx`, `components/package-quote-form.tsx`, `components/fleet.tsx`: the submit button now goes to the quote page; the WhatsApp message carries the code.

### A9. Transport and fleet (L)

The largest change. Today a vehicle has one `pricePerDay` and the form takes free-text points.

| File | Change |
|---|---|
| `lib/types.ts` | `Zone { id, name }`, `TransferRate { service, zoneId, vehicleClass, price }`, `service: "airport-hotel" \| "hotel-hotel" \| "driver"`. `Vehicle` gets `class: "sedan" \| "suv" \| "premium" \| "van"`. |
| `lib/quote.ts` | `vehicleClassFor(pax)`: 1 to 3 sedan, 4 to 5 SUV, above that van or "message us" (decision 7). `transferPrice()`. `FleetForm` gains service, time, adults, kids, remarks; drop-off becomes a zone id. `validateFleet` and `fleetMessage` follow. Tests for the pax boundaries (3, 4, 5, 6). |
| `components/fleet.tsx` | Service tabs, pick-up, drop-off area dropdown, date and time, adults and kids steppers, contact number, remarks. The matching vehicle class is preselected with a fixed price; a "Premium" switch upgrades it. |
| `components/admin/fleet.tsx` | Zones list and a rates grid (service by zone by class). |
| `lib/seed/fleet.ts` | Zones and placeholder rates, clearly marked as sample until decision 9 delivers real ones. |
| `lib/cart.ts`, `components/trip-sheet.tsx` | A transfer in the trip carries its service and price, in place of "one day" estimates. |

"Mix and match for airport transfers" is unclear in the transcript. Working reading: arrival and departure transfers can be booked separately or together. Confirm before building; it is left out of the first cut.

### A10. Desktop and mobile layouts (S, runs through every item)

The site is already responsive, and the brief requires a 390 px check on each change. If the client means two separately designed layouts, or a native mobile app, that is a different scope: see decision 12.

### Phase A exit check

`npm run typecheck && npm run lint && npm test && npm run build`, then a walk through every public page and the admin, in both themes, at 390 px and desktop, in the running site.

## 4. Phase B: backend and real data

Supabase, replacing `lib/store.ts`.

- Tables for tours, packages, hotels, vehicles, zones, rates, seasons, quotes, content. Images move from data URLs to storage.
- Real staff login. The current check (`lib/auth.ts`, `components/admin/login.tsx`) runs in the browser and is not security.
- **Contract prices** for hotels and transport in staff-only tables, with customer price and margin beside them in the admin.
- **Seasonal adjustments:** `Season { name, from, to, percent, appliesTo }`, applied by travel date inside `quoteLines()`.
- Quotes saved server-side with sequential official codes; staff see every quote in the admin.
- "Booked X times" counted from confirmed quotes, with the manual override from A6.
- New admin screens: `components/admin/rates.tsx`, `components/admin/seasons.tsx`, `components/admin/quotes.tsx`; a new `Section` entry for each in `lib/types.ts` and `lib/auth.ts`.

Blocked by: decisions 5, 6, 7, 9 and the actual rate sheets.

## 5. Phase C: WhatsApp automation and CRM

Auto-replies, the welcome flow (language, destination, month, group size), FAQ answers and translation all need the WhatsApp Business Platform: a dedicated number, Meta business verification, approved message templates and per-conversation fees. None of it can be done with the `wa.me` links the site uses now.

Recommendation: use an existing WhatsApp CRM product for the inbox, flows and auto-replies, and have the site push each quote into it. Building a custom inbox, flow builder and CRM is months of work for something that can be rented. The site side is small: one server route that forwards the quote, and the lead fields already collected by the forms.

Estimate separately once decisions 3 and 4 are answered.

## 6. Decisions

Defaults are what Phase A will build if no answer arrives.

| # | Decision | Default for Phase A | Blocks |
|---|---|---|---|
| 1 | Theme default and whether users can switch | Cream default, dark blue toggle | A2 |
| 2 | Popularity counters: manual, automatic or both | Manual now, automatic with override in B | A6 |
| 3 | Which WhatsApp replies are automated; which languages | none | C |
| 4 | CRM inside the admin or separate | Separate product | C |
| 5 | Definition of "similar hotel"; does the customer approve a substitute | Same city and star level; customer confirms first | A7 copy, B |
| 6 | How children count toward seats and price | A child counts as one seat; infants do not | A9, B |
| 7 | Seat limits per vehicle class; what happens above 5 | 1 to 3 sedan, 4 to 5 SUV, 6 and above van or message us | A9 |
| 8 | Final add-ons and shows, with prices and descriptions | Current sample content | A5 content |
| 9 | Who supplies hotel contract rates, transport rates, season calendar | Sample rates, marked as sample | A9 data, B |
| 10 | GST rate, always an extra line | 5%, always separate | A8 |
| 11 | *(new)* Full Google map in place of the current map. Needs a Google Cloud account with billing on the client's side. | Keep current map, add "Open in Google Maps" links | A5 |
| 12 | *(new)* "Mobile app": the phone layout of the website, or a native app | Phone layout of the website | A10, B |
| 13 | *(new)* Where was the slow load seen (which link, phone or laptop, first visit or later) | Fix images regardless | A1 |
| 14 | *(new)* Confirm the items in 1.1 were descriptions of the demo and not new asks | Treat as existing | A4, A5 |

## 7. Suggested order for Phase A

1. A1 performance
2. A2 theme
3. A3 motion and A4 booking buttons
4. A5 tour page content and A6 popularity
5. A8 quote page and PDF (the shared `quoteLines()` lands here)
6. A7 hotels
7. A9 transport
8. Exit check, then hand back for review with the decision list
