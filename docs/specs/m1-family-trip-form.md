# Spec: Family trip form and budget

**Milestone:** M1 · **Status:** Done

Part of the [family trip planner MVP](mvp-family-trip.md).

## 1. Why
As a parent planning a trip within India with my kids and my parents, I want to type where we're starting from and where we're going, pick our travel dates, say who is coming and how much we can spend in total, so that the planner only suggests a trip that suits all of us and fits our budget.

## 2. Done when
- [x] When I open the home page, I can type a start city and a destination city, and as I type I see matching Indian cities and towns (with their state) to pick from.
- [x] I can pick a start date and an end date (up to 4 days in total, starting today or later), how many adults, children (with ages) and seniors are travelling, tick "Someone in our group has limited mobility", and enter a total trip budget in rupees.
- [x] When I submit a valid form, I see a summary such as "Bengaluru → Mysuru, 18–21 Dec 2026 (4 days, 3 nights): 2 adults, 2 children (5, 9), 1 senior" and a budget tracker: "Budget ₹40,000 · ₹8,000 kept aside for food, local travel and entry fees · ₹32,000 for bookings, ₹0 used".
- [x] When a city isn't in India or isn't recognised, I see "We couldn't find this place in India. Check the spelling." When the dates are in the past, longer than 4 days or the wrong way round, the cities are the same, there are no travellers, or the budget is empty or not a number, I see which field needs fixing.
- [x] When I use the form on a phone, every field fits on the screen and can be used without zooming.

## 3. Not now
- Choosing tickets, stays or tours (specs 3 to 5; this spec only shows the empty tracker)
- Places outside India
- More than one destination per trip
- Saving the form between visits
- Calling the AI

---
<!-- Everything below is drafted by the AI and approved by you before any code. -->

## 4. Plan
- **Files:**
  - `data/indian-cities.json`: Indian cities and towns with their state and region (used for suggestions, the India-only check and, in spec 2, the season region)
  - `data/budget-rules.json`: the share kept aside (suggested 0.2) and its label
  - `lib/data/cities.ts` and `lib/data/budget-rules.ts`: Zod schemas and loaders
  - `lib/trip-request.ts`: the `TripRequest` schema below
  - `lib/budget.ts`: works out the kept-aside amount, the booking budget, what's used and what's left (pure functions, easy to test)
  - `app/api/trip/route.ts`: `POST`, checks the request with `TripRequest`, matches both cities against the data, and returns the cleaned-up trip. Later specs add their options to this reply
  - `components/trip-form.tsx`: the form, with an HTML `<datalist>` of city names for suggestions (`"use client"`)
  - `components/trip-planner.tsx`: holds the trip and, from spec 3 on, the chosen options (`"use client"`)
  - `components/budget-tracker.tsx`: the always-visible tracker
  - `components/trip-summary.tsx`: the summary
  - `app/page.tsx`: shows the planner in place of the "Coming soon" label (the safety-tip button stays); changelog line added
- **Data shapes:**
  ```ts
  City = z.object({ id: z.string(), name: z.string(), state: z.string(), region: z.string() })
  TripRequest = z.object({
    startCity: z.string().trim().min(2),           // matched to a City on the server
    destination: z.string().trim().min(2),         // matched to a City on the server
    startDate: z.iso.date(),
    endDate: z.iso.date(),                         // 1 to 4 days in total, counting both ends
    adults: z.number().int().min(0).max(10),
    children: z.array(z.number().int().min(0).max(17)).max(10), // ages
    seniors: z.number().int().min(0).max(10),
    limitedMobility: z.boolean(),
    totalBudget: z.number().int().positive().max(10_000_000), // rupees
  })
  ```
  Extra checks with friendly messages: at least one traveller; start date today or later; end date on or after start date; at most 4 days; start and destination are different cities.
- **Model call:** none.

## 5. Tasks
- [x] Add the Indian cities and budget-rules data files with Zod schemas
- [x] Add the `TripRequest` schema with its extra checks, and `lib/budget.ts`
- [x] Build `POST /api/trip`: check the request and match both cities, with "not found in India" errors
- [x] Build the form with city suggestions, dates, travellers, mobility and budget
- [x] Show field-by-field error messages, the trip summary and the empty budget tracker
- [x] Check the phone layout; add the changelog line

## 6. Check
- [x] Every line in "Done when" is true
- [x] `docs/critic-checklist.md` passes
- [x] `npm run lint` and `npm run build` pass
