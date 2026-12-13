# Spec: Ask about my trip (streaming chat)

**Milestone:** M6 · **Status:** Approved

Builds on the [family itinerary](m5-family-itinerary.md).

<!-- Sections 1–3 were drafted by the AI from your request. Change anything that isn't what you meant. -->

## 1. Why
As a parent planning a trip with kids and seniors, I want to ask questions about my plan in a chat next to the itinerary (for example "Is day 2 too tiring for Grandma?" or "What should we do if it rains?"), so that I get answers about *my* trip without leaving the page.

## 2. Done when
- [ ] As soon as I press "Plan our trip" and my trip appears, I see a chat panel on the right on a laptop (it stays in view as I scroll), and right after the trip summary on a phone. Once I press "Plan my days", the chat knows my day-by-day plan too.
- [ ] When I ask a question, the answer appears word by word as it's written, and I can press "Stop" to end it early.
- [ ] Answers use only my trip: my dates, season, chosen tickets, stay, tours, itinerary and budget. If something isn't in the plan or the data (for example a price or timing we don't have), the chat says it doesn't know and points me to the booking site or agent.
- [ ] When I ask about something that isn't about my trip or travel in India, the chat politely steers me back.
- [ ] When the AI fails, is slow, or the key is missing, I see a friendly message and my question stays in the box so I can send it again.

## 3. Not now
- Saving the chat between visits (it's cleared when the page reloads or I plan a new trip)
- The chat changing the plan, choices or budget (it only answers)
- Booking anything from the chat
- Voice input, images or file uploads

---
<!-- Everything below is drafted by the AI and approved by you before any code. -->

## 4. Plan
- **How streaming works (in plain words):** the server asks Gemini with `streamText` from the AI SDK (already installed) and sends the words back as they arrive with `toTextStreamResponse()`. The browser reads the reply in pieces with `fetch` and `response.body.getReader()` and adds each piece to the screen. **No new dependency:** we don't add `@ai-sdk/react`.
- **Files:**
  - `lib/chat.ts`: the `ChatRequest` schema below and `buildChatSystemPrompt(plan, choices, itinerary)`
  - `app/api/chat/route.ts`: `POST`, server only.
    1. Checks the body with Zod (400 if bad).
    2. Rebuilds the trip plan from `data/*.json` with the existing `checkTrip` and `buildTripPlan`, and looks up the chosen options by id, the same way `/api/itinerary` does. It never trusts names or prices sent from the browser.
    3. Returns 503 with a friendly message if the key is missing.
    4. Calls `streamText` with `GEMINI_MODEL`, the system prompt and the recent messages, with a 30-second timeout and a cap on reply length.
  - `components/trip-chat.tsx` (`"use client"`):
    - the message list and the question box
    - Send, and Stop (an `AbortController`)
    - three starter questions to tap
    - a friendly error, with the question kept in the box
  - `components/itinerary-view.tsx`: tells the planner when the day-by-day plan is ready, so the chat can use it
  - `components/trip-planner.tsx` and `app/page.tsx`:
    - show `TripChat` as soon as the trip plan appears: in a right-hand column on large screens, right after the trip summary on phones
    - widen the page on large screens (`lg:max-w-6xl`) so there's room for the plan and the chat side by side; the form keeps its width
    - other sections stay at the current width
    - the chat column is sticky and scrolls inside itself
  - `app/page.tsx`: changelog entry for M6
  - `CLAUDE.md`, `AGENTS.md`, `GEMINI.md`: add the `POST /api/chat` line to Commands (all three together)
- **Data shapes:**
  ```ts
  ChatMessage = z.object({
    role: z.enum(["user", "assistant"]),
    text: z.string().trim().min(1).max(1000),
  })
  ChatRequest = z.object({
    trip: TripRequest,                          // same form data as /api/trip
    choices: ItineraryChoices,                  // ids only, looked up again on the server
    itinerary: ItineraryFromModel.nullable(),   // the plan shown on screen; treated as text, never as facts
    messages: z.array(ChatMessage).min(1).max(12), // the browser sends only the latest 12
  }) // and the last message must come from the user
  ```
- **Model call:** `streamText`. Settings: `maxOutputTokens` about 500, a 30-second timeout, temperature low.
  - The system prompt holds, as labelled sections:
    - the trip (cities, dates, travellers with children's ages, seniors, mobility)
    - the seasons from the data
    - the chosen tickets, stay and tours, with prices from the data
    - the budget and how much is used
    - the local travel times from the data
    - the itinerary
  - Its rules say:
    - "Answer only from this trip information. Never make up prices, timings, phone numbers, hotels or tours. If the answer isn't here, say you don't know and suggest the booking site or agent listed."
    - "Keep answers short and kind, for a family with children and seniors."
    - "If the question isn't about this trip or travel in India, say so politely and offer to help with the trip."
    - "You can't change bookings or the plan."
  - The user's messages go in as messages, never inside the system prompt, so a question can't rewrite the rules.
- **Safety and cost:** the server rejects long messages and long histories. The key stays on the server. Errors return a fixed friendly message and never the raw error.

## 5. Tasks
- [x] Add `lib/chat.ts`: the `ChatRequest` schema and the system prompt builder
- [x] Build `POST /api/chat`: check the body, rebuild the plan, stream the reply, friendly errors
- [x] Build `components/trip-chat.tsx`: messages, streaming text, Send and Stop, starter questions, errors
- [x] Put the chat to the right of the itinerary on large screens and below it on phones, and widen the page on large screens
- [x] Change (asked for after testing): show the chat as soon as the trip appears, not only after "Plan my days"
- [x] Add the route to the Commands in `CLAUDE.md`, `AGENTS.md` and `GEMINI.md`, and the M6 changelog entry

## 6. Check
- [ ] Every line in "Done when" is true
- [x] `docs/critic-checklist.md` passes
- [x] `npm run lint` and `npm run build` pass (build with no key set)
- [x] Asking "What's the hotel's phone number?" when it isn't in the data gets "I don't know" rather than a made-up number

## 7. Known gaps
- The data files for tickets, stays, tours and travel times are still empty. Until real data is added, the itinerary (and so the chat) can only be tried locally with test data.
