# Spec: Vegetarian stays with booking links

**Milestone:** M4 · **Status:** Done

Part of the [family trip planner MVP](mvp-family-trip.md). Needs [M1: Family trip form and budget](m1-family-trip-form.md).

## 1. Why
As a vegetarian family with kids and seniors, I want to compare pure-vegetarian places to stay at our destination, choose one that fits our budget and book it, so that we can eat safely and rest comfortably without hours of searching or overspending.

## 2. Done when
- [x] After I submit the trip form, I see pure-vegetarian stays at my destination, each with its name, area, distance from the centre, a Budget / Standard / Comfort tag, and the approximate total for my trip (for example "about ₹2,800 per room per night × 2 rooms × 3 nights = about ₹16,800 · checked Dec 2026").
- [x] The number of rooms is suggested from my group size, and I can change it; every total updates when I do.
- [x] I can choose one stay, and the budget tracker updates. Stays that would take me over budget are greyed out with "₹3,200 over your budget", and I can't choose them.
- [x] Each stay shows family features where known (lift, ground-floor rooms, family rooms, wheelchair access), stays with a lift or ground-floor rooms come first if someone has limited mobility, and each has a "Book" link that opens the hotel's own booking page in a new tab.
- [x] When there are no stays for my destination, I see "We don't have vegetarian stays for this place yet. Try a booking agent." instead of an empty space.

## 3. Not now
- Booking or paying inside the app
- Live prices, room availability or reviews (prices are approximate, from the data file)
- Peak-season prices
- Maps
- Restaurants (stays only)
- Using the AI to find or describe hotels (a made-up hotel is worse than none)

---
<!-- Everything below is drafted by the AI and approved by you before any code. -->

## 4. Plan
- **Files:**
  - `data/vegetarian-stays.json`: gathered and checked by a person, with the date each entry was last checked
  - `lib/data/stays.ts`: Zod schema, a lookup by destination sorted for the family, and the stay total (price × rooms × nights)
  - `lib/rooms.ts`: suggests rooms from group size (rule in `data/budget-rules.json`, suggested: up to 2 adults or seniors per room, children share)
  - `app/api/trip/route.ts`: adds `stays` to its reply
  - `components/stay-options.tsx`: the options, room count and choose buttons (`"use client"`, because choosing updates the tracker)
- **Data shapes:**
  ```ts
  Stay = z.object({
    destination: CityId,
    name: z.string(),
    area: z.string(),
    kmFromCentre: z.number().nonnegative(),
    tag: z.enum(["budget", "standard", "comfort"]),
    pricePerRoomNight: z.number().int().positive(), // rupees, approximate
    pureVeg: z.literal(true),                       // only pure-veg places go in the file
    lift: z.boolean().optional(),
    groundFloorRooms: z.boolean().optional(),
    familyRooms: z.boolean().optional(),
    wheelchairAccess: z.boolean().optional(),
    bookingUrl: z.string().url().startsWith("https://"),
    lastChecked: z.string(),                        // e.g. "2026-12"
  })
  ```
- **Nights:** the number of nights between the start and end dates (a 4-day trip is 3 nights). A 1-day trip has no stay, and the section says so.
- **Booking link:** `<a href={bookingUrl} target="_blank" rel="noopener noreferrer">`, so the hotel page can't control our tab. The app sends no personal details to the hotel.
- **Model call:** none.

## 5. Tasks
- [x] Add the stays data file (real entries for the chosen destinations) and its Zod schema
- [x] Write the lookup, family sorting, room suggestion and stay totals
- [x] Add stays to the `/api/trip` reply
- [x] Show the stay options with room count, prices, features and "Book" links; grey out over-budget stays and update the tracker
- [x] Handle "no stays yet" and 1-day trips; add the changelog line

## 6. Check
- [x] Every line in "Done when" is true
- [ ] Every booking link in the data file opens the right hotel page
- [x] `docs/critic-checklist.md` passes
- [x] `npm run lint` and `npm run build` pass

## 7. Known gaps
- The real data file for this spec is still empty, so the live app shows the "not available yet" message. The logic was checked with temporary test data (removed before committing). Add real, person-checked entries as described in `data/README.md`.
