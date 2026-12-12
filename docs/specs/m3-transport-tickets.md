# Spec: Transport tickets and booking agents

**Milestone:** M3 · **Status:** Done

Part of the [family trip planner MVP](mvp-family-trip.md). Needs [M1: Family trip form and budget](m1-family-trip-form.md).

## 1. Why
As a parent booking travel for kids and seniors, I want to compare ticket options for getting there and back, choose the ones that fit our budget, and know where to book them or who can book them for me, so that I can book the right seats quickly without going over what we can spend.

## 2. Done when
- [x] After I submit the trip form, I see the ticket options from my start city to my destination and back, each with mode, class, journey time, a Budget / Standard / Comfort tag and the approximate total for my whole group with the date it was checked (for example "Train, AC 2-tier, about 3 h · about ₹4,500 for 5 travellers · checked Dec 2026").
- [x] I can choose one option for each direction, and the budget tracker updates. Options that would take me over budget are greyed out with "₹2,400 over your budget", and I can't choose them.
- [x] Each option has a "Book" link that opens the official booking site for that mode (railway, state bus, airline or cab operator) in a new tab, with family booking tips (for example "Ask for lower berths for seniors").
- [x] I see booking agents for my start city and destination, each with name, phone, email, languages, what they book (train, bus, flight, cab) and when the details were last checked, plus a "Copy trip details" button that copies my trip and chosen tickets so I can send them to the agent.
- [x] When there are no fares for my route, or no agent in my cities, I see a clear message (for example "We don't have ticket options for Bengaluru → Hampi yet. Try a booking agent.") instead of a guess.

## 3. Not now
- Booking or paying for tickets in the app
- Live fares, seat availability or timetables (fares are approximate, from the data file)
- Sending my details to an agent from the app (I contact them myself)
- Ratings or reviews of agents
- Local travel at the destination (spec 6 plans that; its cost is in the kept-aside amount)

---
<!-- Everything below is drafted by the AI and approved by you before any code. -->

## 4. Plan
- **Files:**
  - `data/transport-fares.json`: approximate fares per route, mode and class, gathered and checked by a person, with the date checked
  - `data/booking-sites.json`: the official booking site for each mode, with family booking tips
  - `data/booking-agents.json`: booking agents per city, gathered and checked by a person. Only businesses that publish these contact details themselves, with the date checked
  - `lib/data/fares.ts`, `lib/data/booking-sites.ts`, `lib/data/agents.ts`: Zod schemas and loaders
  - `lib/tickets.ts`: ticket options for each direction with group totals (pure function, easy to test)
  - `lib/budget.ts` (from spec 1): adds `canAfford(option, chosen, budget)`, used by every option list
  - `app/api/trip/route.ts`: adds `tickets` and `agents` to its reply
  - `components/ticket-options.tsx`: the options and choose buttons (`"use client"`, because choosing updates the tracker)
  - `components/booking-agents.tsx`: the agent list with the "Copy trip details" button
- **Data shapes:**
  ```ts
  TravelMode = z.enum(["train", "bus", "flight", "private-car", "shared-cab"])
  Fare = z.object({
    from: CityId, to: CityId,                 // each direction is its own row
    mode: TravelMode,
    travelClass: z.string(),                  // e.g. "AC 2-tier", "Economy"
    tag: z.enum(["budget", "standard", "comfort"]),
    hours: z.number().positive(),
    adultFare: z.number().int().positive(),   // rupees per person, approximate
    childFare: z.number().int().nonnegative().optional(),
    seniorFare: z.number().int().nonnegative().optional(),
    lastChecked: z.string(),
  })
  BookingSite = z.object({
    mode: TravelMode, name: z.string(),
    url: z.string().url().startsWith("https://"),
    familyTips: z.array(z.string()),
  })
  BookingAgent = z.object({
    city: CityId, name: z.string(),
    phone: z.string(), email: z.string().email().optional(),
    languages: z.array(z.string()).min(1),
    books: z.array(TravelMode).min(1),
    lastChecked: z.string(),
  })
  ```
- **Group total:** for each traveller, use the child or senior fare when the data has one, otherwise the adult fare. A private car is priced per vehicle, not per person. Shown as "about ₹…", never as an exact price.
- **Copy trip details:** a short plain-text message built from the trip summary and chosen tickets. It never includes anything the family didn't type, and it stays on their device until they paste it.
- **Model call:** none.

## 5. Tasks
- [x] Add the fares, booking-sites and booking-agents data files with Zod schemas
- [x] Write `lib/tickets.ts` (options and group totals) and `canAfford`
- [x] Add tickets and agents to the `/api/trip` reply
- [x] Show ticket options: choose one each way, grey out over-budget options, update the tracker
- [x] Show "Book" links with family tips, and booking agents with "Copy trip details"
- [x] Handle "no fares for this route" and "no agent here"; add the changelog line

## 6. Check
- [x] Every line in "Done when" is true
- [ ] Every booking link and agent contact in the data files has been checked by a person
- [x] `docs/critic-checklist.md` passes
- [x] `npm run lint` and `npm run build` pass

## 7. Known gaps
- The real data file for this spec is still empty, so the live app shows the "not available yet" message. The logic was checked with temporary test data (removed before committing). Add real, person-checked entries as described in `data/README.md`.
