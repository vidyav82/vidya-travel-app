# Spec: Currency converter in the chat (Frankfurter)

**Milestone:** M9 · **Status:** Approved

Builds on the [trip chat](m6-trip-chat.md).

<!-- Sections 1–3 were drafted by the AI from your request. Change anything that isn't what you meant. -->

## 1. Why
As a family planning a trip in rupees, sometimes with relatives abroad or money in another currency, I want to ask the chat "How much is my ₹25,000 hotel budget in US dollars?" and get a real, current answer, so that I understand the costs in the money I know.

## 2. Done when
- [ ] When I ask the chat to convert an amount ("₹25,000 in dollars", "How much is 100 euros in rupees?", "my budget in pounds"), the answer gives the converted amount using today's rate from Frankfurter, and says which day the rate is from.
- [ ] "My budget", "my stay" or "what's left" use the amounts from my trip, so I don't have to type them.
- [ ] Each answer reminds me that banks and exchange counters charge a bit more than this rate.
- [ ] When I ask about a currency Frankfurter doesn't have, or Frankfurter can't be reached, the chat says so kindly and doesn't guess a rate.

## 3. Not now
- A converter box or currency switch elsewhere on the page (the chat only)
- Showing the whole page or the budget tracker in another currency
- Old rates, rate charts or alerts
- Cryptocurrencies

---
<!-- Everything below is drafted by the AI and approved by you before any code. -->

## 4. Plan
- **How it works (in plain words):**
  - The chat gets a **tool**: a small function on our server that Gemini can ask us to run.
  - When a question needs a conversion, Gemini asks for it, for example "convert 25000 INR to USD".
  - Our server calls Frankfurter, checks the reply, and gives Gemini the converted amount and the rate's date. Gemini then writes the answer.
  - Frankfurter does the arithmetic. Gemini only puts the result into words, so it never makes up a rate or does the sum itself.
- **The API:**
  - The call: `GET https://api.frankfurter.dev/v1/latest?amount=25000&base=INR&symbols=USD`
  - It's free, needs no key, and uses European Central Bank rates, updated once a working day.
  - It returns, for example, `{ amount: 25000, base: "INR", date: "2026-12-11", rates: { USD: 290.6 } }`.
- **Rule change (`CLAUDE.md`, `AGENTS.md`, `GEMINI.md` together):**
  - Add under Code conventions: "Exchange rates come only from the Frankfurter API at request time, shown with their date. Never from the model's memory, and never saved into `data/*.json`."
  - Add `api.frankfurter.dev` as the one outside service the app calls besides Gemini.
  - The only secret stays `GOOGLE_GENERATIVE_AI_API_KEY`.
- **Files:**
  - `lib/currency.ts` (server only):
    - `CurrencyCode`: a Zod schema for three capital letters, such as `INR`
    - `FrankfurterReply`: a Zod schema for the reply above
    - `convertCurrency({ amount, from, to })`, which:
      - calls Frankfurter with a 5-second timeout
      - keeps each rate for an hour (Next.js `fetch` caching), so repeated questions don't call it again
      - checks the reply with Zod
      - returns `{ ok: true, amount, from, to, result, date }`, with the result rounded to 2 decimal places, or `{ ok: false, reason }` when the currency is unknown or the service is down
      - only the amount and the two currency codes are sent; nothing about the family
  - `app/api/chat/route.ts`: give `streamText` a `convertCurrency` tool:
    - its input schema is `{ amount: positive number, up to 100 crore; from: CurrencyCode; to: CurrencyCode }`
    - it calls `lib/currency.ts`
    - add `stopWhen: stepCountIs(3)`, so Gemini can call the tool and then answer
  - `lib/chat.ts`: prompt rules:
    > "For any money conversion, call convertCurrency; never use a rate from memory. Use the trip's amounts (budget, used, left, stay, tickets) when the family refers to them. Give the result, the rate's date, and a reminder that banks and exchange counters charge more. If the tool fails, say the rate isn't available right now."
  - `components/trip-chat.tsx`: change one starter question to "What is our budget in US dollars?"
  - `app/page.tsx`: the M9 changelog entry. Rule files: the `api.frankfurter.dev` note.
- **Data shapes:** the tool input and `FrankfurterReply` above, both checked with Zod.
- **Model call:** the same `streamText` chat call, plus the one tool.

## 5. Tasks
- [x] Add the exchange-rate rule to `CLAUDE.md`, `AGENTS.md` and `GEMINI.md`
- [x] Add `lib/currency.ts` with the Zod schemas and `convertCurrency`
- [x] Give the chat the `convertCurrency` tool and the prompt rules
- [x] Update the starter question and add the M9 changelog entry

## 6. Check
- [ ] Every line in "Done when" is true
- [x] `docs/critic-checklist.md` passes
- [x] `npm run lint` and `npm run build` pass (build with no key set; nothing calls Frankfurter at build time)
- [x] "₹25,000 in dollars" matches what Frankfurter returns for the same day

## 7. Notes from testing (13 Dec 2026)
- ₹25,000 → $270.49, ₹40,000 → €399.98 and £334.01, all matching Frankfurter's rates of 11 Dec 2026. A Bitcoin request was declined without a guess.
- Conversion answers take about 5–9 seconds, because Gemini first asks for the rate and then writes the answer. The chat shows "Thinking…" meanwhile.
