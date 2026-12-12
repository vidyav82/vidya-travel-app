# Spec: Family itinerary from the chosen options

**Milestone:** M5 · **Status:** Done

Part of the [family trip planner MVP](mvp-family-trip.md). Needs specs [M1](m1-family-trip-form.md), [M2](m2-season-packing-list.md), [M3](m3-transport-tickets.md), [M4 stays](m4-vegetarian-stays.md) and [M4 tours](m4-guided-tours.md).

## 1. Why
As a parent travelling with kids and seniors, I want a day-by-day plan built from the tickets, stay and tours we chose, at a gentle pace that suits the season, so that everyone knows what's happening each day, nobody is worn out, and we don't waste time working out how to get around.

## 2. Done when
- [x] When I've chosen my options and press "Plan my days", I see one card per travel date, each with morning, afternoon and evening, and a rest break every day. The first and last days include my chosen journeys, and my chosen tours each appear once.
- [x] Each card shows how to get from place to place (for example "Hotel → Mysore Palace: auto-rickshaw, about 15 min"), using travel times from the data file, or "Travel time not known, please check locally" when a route isn't in it.
- [x] No day has more travel than the family limits below. If someone has limited mobility, the plan avoids long walks; in hot months, outdoor visits are in the morning or evening; in the monsoon, each day has an indoor fallback.
- [x] The plan adds no paid bookings I didn't choose, so my budget tracker doesn't change.
- [x] When the AI fails or is slow, I see a friendly message and a "Try again" button, and my choices are kept.

## 3. Not now
- Editing or reordering days
- Live traffic or timetables
- Restaurant suggestions
- Printing or sharing the plan

---
<!-- Everything below is drafted by the AI and approved by you before any code. -->

## 4. Plan
- **Family limits** (in `data/budget-rules.json` next to the other family rules, used by the prompt and checked after):
  - at most 4 hours of travel on the first and last day (including the main journey), 2 hours on the days between
  - at least one rest break of 1 hour or more each day
  - no planned activity after 8 pm when children under 6 or seniors are travelling
- **Files:**
  - `lib/itinerary.ts`: the `Itinerary` schema below and `checkFamilyLimits(itinerary)`
  - `app/api/itinerary/route.ts`: `POST`, server only. Takes the trip request and the ids of the chosen tickets, stay and tours, looks each one up again in the data files (never trusting prices or names sent from the browser), adds the seasons and local travel times, calls the model, then checks the reply
  - `components/itinerary-view.tsx`: the day cards
- **Data shapes:**
  ```ts
  LocalMode = z.enum(["private-car", "auto-rickshaw", "taxi", "walk"])
  Leg = z.object({
    from: z.string(), to: z.string(),
    mode: z.union([TravelMode, LocalMode]),
    minutes: z.number().int().positive().nullable(), // null = not in the data
  })
  Itinerary = z.object({
    days: z.array(z.object({
      date: z.iso.date(),
      morning: z.string(), afternoon: z.string(), evening: z.string(),
      rest: z.string(),
      indoorFallback: z.string().optional(),       // required in the monsoon
      tourIds: z.array(z.string()),                // only chosen tours
      legs: z.array(Leg),
    })).min(1).max(4),
  })
  ```
- **Model call:** `generateObject` with the `Itinerary` schema and `GEMINI_MODEL`. The prompt passes the dates, travellers (children's ages, seniors, mobility), the season for each date, the chosen journeys, stay and tours, the local travel times and the family limits, and says: "Use only these places, tours and travel times. Put each chosen tour on exactly one day. If a travel time is missing, set minutes to null. Don't add anything that has to be paid for and booked."
- **Checking the reply:** the server replaces every `minutes` with the value from the data file, rejects any tour id that wasn't chosen or is repeated or missing, and checks the family limits. If a check fails, it asks the model once more with the problem described; if it fails again, the family sees the friendly error.

## 5. Tasks
- [x] Add the family limits and the `Itinerary` schema with `checkFamilyLimits`
- [x] Build `POST /api/itinerary`: look up the choices, call the model, check and correct the reply
- [x] Add the "Plan my days" button and the day cards, with "not known" travel times
- [x] Add loading, error and "Try again" states; add the changelog line

## 6. Check
- [x] Every line in "Done when" is true
- [x] `docs/critic-checklist.md` passes
- [x] `npm run lint` and `npm run build` pass

## 7. Known gaps
- The real data file for this spec is still empty, so the live app shows the "not available yet" message. The logic was checked with temporary test data (removed before committing). Add real, person-checked entries as described in `data/README.md`.
