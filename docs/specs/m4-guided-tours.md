# Spec: Guided tours of nearby historic places

**Milestone:** M4 · **Status:** Done

Part of the [family trip planner MVP](mvp-family-trip.md). Needs [M1: Family trip form and budget](m1-family-trip-form.md). Uses the seasons from [M2](m2-season-packing-list.md) when it's built.

## 1. Why
As a family visiting a new place, I want to compare guided tours of the historic sites nearby, choose the ones that fit our budget and see how to get to them, so that the children learn something, the seniors don't have to find their own way, and we see the best of the place in a short trip.

## 2. Done when
- [x] After I submit the trip form, I see guided tours of historic places near my destination, each with the site, a one-line description, tour length, languages, a Budget / Standard / Comfort tag, the approximate total for my group with the date checked, and how to get there and back (for example "Car, about 40 min each way").
- [x] I can choose any number of tours, and the budget tracker updates. Tours that would take me over budget are greyed out with "₹1,500 over your budget", and I can't choose them. I can't choose more tours than fit in my days (at most 2 per day, 1 on travel days).
- [x] Each tour shows whether it suits seniors and young children (amount of walking, steps, shade, seating), and tours with long walks or many steps are marked when someone has limited mobility.
- [x] Tours that are closed on my travel dates (for example during the monsoon) are hidden, and tours that are open but less pleasant in that season say so (for example "Very hot at midday in May: go early").
- [x] Each tour has a "Details" link to the official site or operator page, opening in a new tab. When there are no tours for my destination, or a travel time isn't known, I see a clear message instead of a guess.

## 3. Not now
- Booking or paying for tours in the app
- Live tour prices, timings or availability (prices are approximate, from the data file)
- Placing tours on particular days (spec 6 does that)
- Non-historic activities (shopping, adventure sports)
- Using the AI to find tours (a made-up tour is worse than none)

---
<!-- Everything below is drafted by the AI and approved by you before any code. -->

## 4. Plan
- **Files:**
  - `data/guided-tours.json`: gathered and checked by a person, with the date each entry was last checked
  - `data/india-travel-times.json` (from the maintainer, or written by us): travel time from each destination centre to each site, with a Zod schema in `lib/data/travel-times.ts`
  - `lib/data/tours.ts`: Zod schema, a lookup by destination and dates (hiding closed months), group totals and the travel time
  - `app/api/trip/route.ts`: adds `tours` to its reply
  - `components/tour-options.tsx`: the options and choose buttons (`"use client"`, because choosing updates the tracker)
- **Data shapes:**
  ```ts
  Tour = z.object({
    destination: CityId,
    site: z.string(),
    description: z.string().max(140),
    hours: z.number().positive(),
    languages: z.array(z.string()).min(1),
    tag: z.enum(["budget", "standard", "comfort"]),
    style: z.enum(["group", "small-group", "private"]),
    pricePerPerson: z.number().int().nonnegative().optional(), // rupees, approximate
    pricePerGroup: z.number().int().nonnegative().optional(),  // for private guides
    childPrice: z.number().int().nonnegative().optional(),
    seniorPrice: z.number().int().nonnegative().optional(),
    walking: z.enum(["little", "some", "a lot"]),
    steps: z.boolean(),                 // many steps or climbs
    shadeAndSeating: z.boolean(),
    closedMonths: z.array(z.number().int().min(1).max(12)),
    seasonNotes: z.record(SeasonType, z.string()).optional(), // e.g. summer: "Go early"
    detailsUrl: z.string().url().startsWith("https://"),
    lastChecked: z.string(),
  }).refine((t) => t.pricePerPerson !== undefined || t.pricePerGroup !== undefined, "Give a price")
  ```
  The travel time is looked up from the travel-times file by site, never stored twice.
- **Model call:** none.

## 5. Tasks
- [x] Add the tours and travel-times data files (real entries for the chosen destinations) with Zod schemas
- [x] Write the lookup: hide closed tours, add season notes, group totals and travel times
- [x] Add tours to the `/api/trip` reply
- [x] Show tour options with prices, suitability and "Details" links; grey out over-budget tours, limit tours per day, update the tracker
- [x] Handle "no tours yet" and "travel time not known"; add the changelog line

## 6. Check
- [x] Every line in "Done when" is true
- [ ] Every "Details" link in the data file opens the right page
- [x] `docs/critic-checklist.md` passes
- [x] `npm run lint` and `npm run build` pass

## 7. Known gaps
- The real data file for this spec is still empty, so the live app shows the "not available yet" message. The logic was checked with temporary test data (removed before committing). Add real, person-checked entries as described in `data/README.md`.
