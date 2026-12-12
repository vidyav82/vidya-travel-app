# MVP: Family trip planner (kids and seniors)

**Status:** Built (waiting for real data) · **Specs:** 6 (M1 to M5)

## The MVP in one sentence

A family with kids and seniors types a start city and a destination in India, their travel dates (up to 4 days) and a total trip budget. They get the Indian season for those dates and a packing list, then choose transport tickets, a vegetarian stay and guided tours from options that never take them over budget, with booking links and agent contacts, and finally a gentle day-by-day plan built from their choices.

## Who it's for

Families who travel with young children and older parents. They need:

- a slow pace, with short travel legs and rest time
- clothes and emergency items suited to the season, the children and the seniors
- pure-vegetarian food and stays
- guided visits, so nobody has to plan routes on foot
- options to choose from, with prices, that stay within what they can spend
- someone to call, a booking agent, if booking online is hard

## How a family uses it

```mermaid
flowchart LR
  A["✍️ Trip form<br/>cities · dates · people · budget"] --> B["🌦️ Season and<br/>packing list"]
  A --> C["🎟️ Choose tickets"]
  A --> D["🏨 Choose a stay"]
  A --> E["🏛️ Choose tours"]
  C --> F["💰 Budget tracker<br/>never goes over"]
  D --> F
  E --> F
  F --> G["🗓️ Day-by-day plan<br/>from the choices"]
```

## The six specs, in build order

| # | Spec | What the family gets | Uses AI? |
| --- | --- | --- | --- |
| 1 | [M1: Family trip form and budget](m1-family-trip-form.md) | Type start and destination cities (India only), pick travel dates (up to 4 days), who is travelling and a total budget; see a budget tracker | No |
| 2 | [M2: Season and packing list](m2-season-packing-list.md) | The Indian season for the travel dates, clothes to pack, and an emergency kit for kids and seniors | No |
| 3 | [M3: Transport tickets and booking agents](m3-transport-tickets.md) | Ticket options with fares; choose one each way within budget; booking links and agent contacts | No |
| 4 | [M4: Vegetarian stays](m4-vegetarian-stays.md) | Pure-veg stay options with prices for the nights of the trip; choose one within budget | No |
| 5 | [M4: Guided tours](m4-guided-tours.md) | Guided tours of nearby historic places open on the travel dates; choose any within budget | No |
| 6 | [M5: Family itinerary](m5-family-itinerary.md) | A day-by-day plan built from the chosen tickets, stay and tours, suited to the season | Yes |

Specs 2 to 5 each need only spec 1, so they can be built in any order once the form works. Spec 6 comes last because it plans around what the family chose.

## The budget rule

The family enters **one total budget** for the trip, in rupees.

1. **Part is kept aside** for things the app can't price: food, local travel and entry fees. The share is set in `data/budget-rules.json` (suggested: 20%) and shown plainly, for example "₹8,000 kept aside for food, local travel and entry fees".
2. **The rest is the booking budget**, shared by tickets, the stay and tours.
3. **Every option shows its total cost for the whole group**, for example the stay's price × rooms × nights, or a fare × travellers using child and senior fares where known.
4. **The family can't choose an option that would go over.** Options that cost more than what's left are greyed out with "₹2,400 over your budget". Choosing or un-choosing an option updates a budget tracker that's always on screen: "₹31,200 of ₹32,000 used · ₹800 left".
5. **If even the cheapest options don't fit**, the app says so: "The cheapest tickets, stay and tours together cost about ₹38,500. Try a bigger budget or fewer days."

Each option also carries a **Budget / Standard / Comfort** tag, so a family can scan quickly, but the money limit is what decides what they can choose.

Prices are **approximate**, come from data files, and show the date they were checked. The app says that real prices at booking time may differ.

## Decisions that apply to every spec

1. **India only.** The family types their start and destination cities. The form suggests matching Indian cities and towns as they type, and accepts only places in `data/indian-cities.json`. Anything else gets "We couldn't find this place in India. Check the spelling."
2. **Season comes from the travel dates.** The app looks up each travel date's month in `data/india-seasons.json` for the destination's region. The packing list, the tours (some sites close in the monsoon) and the itinerary all use it.
3. **Facts come from data files, never from the AI.** Seasons, travel times, fares, hotels, tours and booking agents live in `data/*.json`, checked by Zod. The AI only arranges the family's choices into a plan. A made-up hotel, fare or agent could leave a family stranded or out of pocket, so the app never shows one.
4. **Booking means a link or a contact, not a payment.** The app links to official booking pages (the hotel's own site, the railway, bus or airline site) and lists booking agents to call. Taking bookings or payments inside the app would need accounts, payments and a database, which the project rules leave out unless a spec asks for them.
5. **Options are only as broad as the data.** Any Indian city can be typed in, but tickets, stays, tours and agents appear only for cities and routes in the data files. Elsewhere the app says "We don't have … for this place yet" instead of guessing.
6. **Family pace is a rule, not a hope.** Plans keep each day's travel short and include rest. The limits are written down in spec 6.
7. **Health content stays general.** The emergency list is a checklist of items to carry, not medical advice, and it says so.

## Not in the MVP

- Taking bookings or payments in the app
- Live prices, seat or room availability, or reviews
- Peak-season pricing (prices are one approximate figure per option)
- User accounts, saved or shared trips
- Maps
- Trips longer than 4 days, or with more than one destination
- Non-vegetarian or other dietary options
- Usage limits on the AI (needed before sharing the link widely)

## Decided

- **Booking help is links plus agent contacts.** No booking inside the app. *(Confirmed 2026-12-12.)*
- **Start and destination are typed in**, limited to places in India.
- **Travel dates, not just a month**, decide the season.
- **One total budget** that the chosen options can never go over.

## Open questions (please decide before approving)

1. **Which cities and routes get data first?** Any Indian city can be typed in, but options need real data. Suggestion: 3 to 5 destinations (for example Mysuru, Jaipur, Agra, Varanasi and Madurai) and routes to them from 3 to 5 big cities (for example Bengaluru, Chennai, Delhi, Mumbai and Hyderabad).
2. **Who gathers and checks the data?** Fares, hotels, tours and agent contacts must be real and checked by a person, never copied from the AI's suggestions.
3. **The travel-times and seasons files don't exist yet.** `data/README.md` says the workshop maintainer will add them. Wait for those, or write our own?
4. **How much should be kept aside** for food, local travel and entry fees? Suggested: 20% of the total.
