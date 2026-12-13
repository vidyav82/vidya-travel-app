# Spec: Hospitals and places on Google Maps (free links)

**Milestone:** M8 · **Status:** Approved

Builds on the [trip chat](m6-trip-chat.md).

<!-- Sections 1–3 were drafted by the AI from your request. Change anything that isn't what you meant. -->

## 1. Why
As a parent travelling with children and seniors, I want to find the hospitals near where we're staying and see the places we'll visit on Google Maps, so that I feel safe and know how to get around. I want this without the app paying for a Maps service.

## 2. Done when
- [ ] When my trip is planned, I see a "🏥 Hospitals and places on Google Maps" card. Its "Hospitals near us" link opens Google Maps showing hospitals near my chosen stay, or near the destination centre if I haven't chosen one.
- [ ] Each tour in the card has "Open in Google Maps" and "Directions from our stay" links. Before I choose a stay, the directions start from the destination centre.
- [ ] The card shows India's emergency number, 112, and tells me to call a hospital ahead to confirm.
- [ ] When I ask the chat about hospitals or places (for example "What are the famous hospitals where I'm visiting?" or "How do we get to the palace?"), the answer gives me a Google Maps link I can tap to check for myself. It never makes up a hospital, address, phone number or opening time. (Changed after testing: the first version only pointed to the card.)
- [ ] Links open in a new tab, and work on a phone, where they open the Google Maps app if it's installed.

## 3. Not now
- Showing hospital names, phone numbers or opening hours inside the app (Google Maps shows them when you open the link)
- The chat looking things up in Google Maps (that needs the paid Maps grounding)
- A map embedded in the page
- Pharmacies, ATMs or other kinds of places

---
<!-- Everything below is drafted by the AI and approved by you before any code. -->

## 4. Plan
- **How it works (in plain words):**
  - Google publishes a free, documented link format called "Maps URLs". It needs no key and has no cost.
  - The app only builds links. Google Maps itself shows the real hospitals, phone numbers, opening hours and routes when you open them.
  - Nothing new is installed and there's no new secret.
  - The link formats:
    - search: `https://www.google.com/maps/search/?api=1&query=<words>`
    - directions: `https://www.google.com/maps/dir/?api=1&origin=<from>&destination=<to>`
- **Files:**
  - `lib/maps-links.ts`: small functions, usable in the browser, with no key and no network calls:
    - `mapsSearchUrl(query)` and `mapsDirectionsUrl(from, to)`, built with `URLSearchParams` so names are safely encoded
    - `stayLocation(plan, stay)`, which gives "Stay name, area, City, State", or "City centre, State" when no stay is chosen
  - `components/maps-links.tsx`: the "🏥 Hospitals and places on Google Maps" card:
    - "Hospitals near us" (the query is "hospitals near <stay location>")
    - one row per tour on offer, with "Open in Google Maps" (site and city) and "Directions from our stay"
    - "Emergency: call 112" and "Call ahead to confirm"
  - `components/trip-planner.tsx`: show the card after the packing list. It uses the chosen stay, so the links update when the family picks one.
  - `data/emergency-kit.json`: add India's emergency number to the data rather than typing it in code: `"emergencyNumber": { "number": "112", "label": "India's emergency number (police, fire, ambulance)" }`, with its Zod schema in `lib/data/packing.ts`. Please confirm 112 is right; it's India's single emergency number.
  - `lib/chat.ts`:
    - add the emergency number and a `googleMapsLinks` list to the trip facts: hospitals near the stay, places to visit, and each tour's place and directions, all built on the server with `lib/maps-links.ts`
    - a prompt rule: "You can't look up real places. For questions about hospitals, places, distances or opening hours, give the matching Google Maps link from the facts, exactly as written, so the family can check for themselves. If no link fits, give a Google Maps search link in the same format. Never name a hospital, address or phone number that isn't in the facts."
  - `components/trip-chat.tsx`: show Google Maps addresses in answers as tappable links that open in a new tab. Only `https://www.google.com/maps/` addresses become links; anything else stays plain text.
  - `app/page.tsx`: the M8 changelog entry
- **Data shapes:** none from the model. The links are built from the trip plan, which the server already checked.
- **Model call:** no new call. The chat keeps its current call with the one extra rule.

## 5. Tasks
- [x] Add the emergency number to `data/emergency-kit.json` and its schema
- [x] Add `lib/maps-links.ts`
- [x] Build the "Hospitals and places on Google Maps" card and show it in the planner
- [x] Add the "can't look up places" rule and the emergency number to the chat
- [x] Add the M8 changelog entry
- [x] Change (asked for after testing): the chat answers place questions with a Google Maps link, shown as a tappable link

## 6. Check
- [ ] Every line in "Done when" is true
- [x] `docs/critic-checklist.md` passes
- [x] `npm run lint` and `npm run build` pass
- [x] Asking the chat "Which hospital is closest to our hotel?" or "What are the famous hospitals where I'm visiting?" gives a Google Maps link and names no hospital

## 7. Known gaps
- The tour rows ("Open in Google Maps", "Directions from our stay") couldn't be tried in the browser yet, because `data/guided-tours.json` is empty. Until it has tours, the card shows a "See places to visit on Google Maps" link instead.
- The "Hospitals near <stay>" link uses the stay's name and area, so it can only be tried once `data/vegetarian-stays.json` has stays. Until then it searches near the destination.
