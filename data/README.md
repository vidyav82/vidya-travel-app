# Reference data

The app reads these files; it never asks the model to guess them. Each file is checked with a Zod schema in `lib/data/` when the app starts, so a typo shows up as a clear error in `npm run build` instead of a wrong answer on the page.

## What's here

| File | What it holds | Status |
| --- | --- | --- |
| `indian-cities.json` | Indian cities and towns the form accepts, with state, climate region and other names (Bangalore → Bengaluru) | ✅ Filled in |
| `india-seasons.json` | Season, temperature, rain and a short description for each climate region and month | ✅ Filled in (general climate guide) |
| `packing-guide.json` | Clothes by temperature, extra items for rain, and general items | ✅ Filled in |
| `emergency-kit.json` | India's emergency number (112) and the emergency checklist: medicines, first aid, documents, contacts | ✅ Filled in |
| `budget-rules.json` | Share of the budget kept aside, travellers per room, tours per day, family pace limits | ✅ Filled in |
| `booking-sites.json` | The official booking site for each travel mode, with family tips | ⚠️ Trains only |
| `transport-fares.json` | Approximate fares between cities, by mode and class | ❌ Empty: needs real data |
| `vegetarian-stays.json` | Pure-vegetarian places to stay, with price and booking link | ❌ Empty: needs real data |
| `guided-tours.json` | Guided tours of historic places, with price, walking and closed months | ❌ Empty: needs real data |
| `booking-agents.json` | Booking agents and their published contact details | ❌ Empty: needs real data |
| `india-travel-times.json` | Local travel times from a city centre to tour sites, and between sites | ❌ Empty: needs real data |

The empty files are empty on purpose. A made-up hotel, fare, tour or phone number could leave a family stranded or out of pocket, so every entry must be **real and checked by a person**. Never copy entries from an AI's suggestions. Until a file has entries, the app says "We don't have … for this place yet".

## Adding real entries

Use ids in lowercase with dashes. `city`, `from`, `to` and `destination` use the city `id` from `indian-cities.json`. `lastChecked` is the year and month you checked the entry, such as `"2026-12"`. Prices are whole rupees. Links must start with `https://`.

**`transport-fares.json`**: one entry per direction. For a private car, `adultFare` is the price for the whole car. `childFare` and `seniorFare` are optional; without them, the adult fare is used and the app says so.

```json
{ "id": "blr-mys-train-cc", "from": "bengaluru", "to": "mysuru", "mode": "train",
  "travelClass": "AC chair car", "tag": "standard", "hours": 2.5,
  "adultFare": 0, "childFare": 0, "seniorFare": 0, "lastChecked": "2026-12" }
```

**`vegetarian-stays.json`**: only pure-vegetarian places. The features (`lift`, `groundFloorRooms`, `familyRooms`, `wheelchairAccess`) are optional; leave out what you don't know.

```json
{ "id": "", "destination": "mysuru", "name": "", "area": "", "kmFromCentre": 0,
  "tag": "standard", "pricePerRoomNight": 0, "pureVeg": true, "lift": true,
  "bookingUrl": "https://…", "lastChecked": "2026-12" }
```

**`guided-tours.json`**: give `pricePerPerson` (with optional `childPrice` and `seniorPrice`) or `pricePerGroup` for a private guide. `closedMonths` hides the tour on trips in those months; `seasonNotes` adds advice per season.

```json
{ "id": "", "destination": "mysuru", "site": "", "description": "", "hours": 2,
  "languages": ["English"], "tag": "budget", "style": "group", "pricePerPerson": 0,
  "walking": "some", "steps": false, "shadeAndSeating": true, "closedMonths": [],
  "seasonNotes": { "summer": "Go early" }, "detailsUrl": "https://…", "lastChecked": "2026-12" }
```

**`booking-agents.json`**: only businesses that publish these contact details themselves.

```json
{ "id": "", "city": "mysuru", "name": "", "phone": "", "email": "",
  "languages": ["Kannada", "English"], "books": ["train", "bus"], "lastChecked": "2026-12" }
```

**`india-travel-times.json`**: `from` and `to` are a city id (its centre) or a tour id (its site). One entry covers both directions. `mode` is one of `private-car`, `auto-rickshaw`, `taxi` or `walk`.

```json
{ "from": "mysuru", "to": "<tour id>", "mode": "auto-rickshaw", "minutes": 15 }
```

**`booking-sites.json`**: add the official site for other modes (`bus`, `flight`, `private-car`, `shared-cab`) when you have one you trust.

After editing, run `npm run build`. If an entry has a mistake, the build stops with an error that shows which field is wrong.
