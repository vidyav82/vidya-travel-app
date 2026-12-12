# Spec: Season and packing list for the travel dates

**Milestone:** M2 · **Status:** Done

Part of the [family trip planner MVP](mvp-family-trip.md). Needs [M1: Family trip form and budget](m1-family-trip-form.md).

## 1. Why
As a parent packing for kids and seniors, I want to know what the season will be like at our destination on our travel dates, which clothes to bring and which emergency items to carry, so that nobody is too hot, too cold, caught in the rain or without medicine.

## 2. Done when
- [x] When I submit the trip form, I see the Indian season at my destination for my travel dates, for example "Winter in South Karnataka: cool mornings, warm days, little rain". If my dates span two months with different seasons, I see both.
- [x] I see a clothes list that suits that season, with extra items for children and for seniors only when they're travelling (for example a warm cap for seniors in winter, rain covers and spare clothes for young children in the monsoon).
- [x] I see an emergency kit checklist, grouped as Medicines, First aid, Documents and Contacts, with a note: "This is a checklist, not medical advice. Ask your doctor about medicines."
- [x] I can tick items off as I pack (the ticks don't need to survive a page reload).
- [x] When there's no season data for my destination's region, I see "Season not known for these dates" and the general list, never a guess.

## 3. Not now
- Live weather forecasts
- Printing, downloading or sharing the list
- Shopping links
- Using the AI (the list comes from data files, so it's the same every time and can be checked)

---
<!-- Everything below is drafted by the AI and approved by you before any code. -->

## 4. Plan
- **Files:**
  - `data/india-seasons.json`: season type and a short description for each region and month (from the maintainer, or written by us)
  - `data/packing-guide.json`: clothes per temperature (hot, warm, mild, cool, cold), extra items for rain, and general items; each item marked for everyone, children or seniors. *Changed while building:* the season name alone wasn't enough, because winter in Shimla and winter in Chennai need very different clothes, so each season entry also has a temperature and a rain flag.
  - `data/emergency-kit.json`: the grouped emergency checklist
  - `lib/data/seasons.ts`: Zod schema and `seasonsFor(region, startDate, endDate)`, which returns one entry per distinct month in the date range
  - `lib/packing.ts`: builds the list from the seasons and travellers (pure function, easy to test)
  - `app/api/trip/route.ts`: adds `seasons` and `packing` to its reply
  - `components/packing-list.tsx`: the season and checklist (`"use client"` only for the tick boxes)
- **Data shapes:**
  ```ts
  SeasonType = z.enum(["summer", "monsoon", "post-monsoon", "winter"])
  Temperature = z.enum(["hot", "warm", "mild", "cool", "cold"])
  SeasonEntry = z.object({
    region: z.string(), month: z.number().int().min(1).max(12),
    season: SeasonType, temperature: Temperature, rain: z.boolean(), description: z.string(),
  })
  PackingItem = z.object({ item: z.string(), for: z.enum(["everyone", "children", "seniors"]) })
  PackingGuide = z.object({
    general: z.array(PackingItem),
    byTemperature: z.record(Temperature, z.array(PackingItem)),
    rain: z.array(PackingItem),
  })
  EmergencyKit = z.object({
    medicines: z.array(PackingItem), firstAid: z.array(PackingItem),
    documents: z.array(PackingItem), contacts: z.array(PackingItem),
  })
  ```
- **Emergency kit, first draft for you to review:**
  - *Medicines:* each senior's regular prescriptions plus a few days' extra; children's fever and pain relief (as advised by your doctor); oral rehydration salts; motion-sickness remedy
  - *First aid:* plasters, antiseptic, insect repellent, sunscreen, hand sanitiser, a thermometer
  - *Documents:* ID for everyone (photocopies and phone photos), health insurance card, a list of each senior's medicines and conditions, printed or saved tickets and hotel booking
  - *Contacts:* family doctor's number, an emergency contact at home, the hotel's number, the booking agent's number
- **Model call:** none.

## 5. Tasks
- [x] Add the seasons, packing-guide and emergency-kit data files with Zod schemas
- [x] Write `seasonsFor` and `lib/packing.ts`
- [x] Add seasons and packing to the `/api/trip` reply
- [x] Show the season, clothes list and emergency kit with tick boxes
- [x] Handle "season not known"; add the changelog line

## 6. Check
- [x] Every line in "Done when" is true
- [x] `docs/critic-checklist.md` passes
- [x] `npm run lint` and `npm run build` pass
