import { z } from "zod";
import { formatRupees } from "@/lib/budget";
import { MAX_CHAT_MESSAGES, MAX_QUESTION_LENGTH } from "@/lib/chat-limits";
import { ItineraryChoices } from "@/lib/itinerary";
import { mapsDirectionsUrl, mapsSearchUrl, siteLocation, stayLocation } from "@/lib/maps-links";
import { stayTotal } from "@/lib/pricing";
import type { FoundChoices, TripPlan } from "@/lib/trip-plan";

/**
 * The "Ask about my trip" chat. The browser sends the trip form, the chosen
 * ids, the plan on screen and the recent messages. The server looks the trip
 * up again in the data files and gives the model only those facts.
 */


const ChatMessage = z.object({
  role: z.enum(["user", "assistant"]),
  // Answers can be longer than questions; this is a safety cap, not a style rule.
  text: z.string().trim().min(1).max(4000),
});
export type ChatMessage = z.infer<typeof ChatMessage>;

/** The day-by-day plan as shown on screen. Treated as text, never as facts. */
const Words = z.string().max(1000);
const ItineraryOnScreen = z.object({
  days: z
    .array(
      z.object({
        date: z.iso.date(),
        morning: Words,
        afternoon: Words,
        evening: Words,
        rest: Words,
        indoorFallback: Words,
        tourIds: z.array(z.string().max(100)).max(20),
        legs: z.array(z.object({ from: z.string().max(200), to: z.string().max(200), mode: z.string().max(40) })).max(20),
      }),
    )
    .max(60),
});

export const ChatRequest = z.object({
  trip: z.unknown(), // checked by checkTrip on the server
  choices: ItineraryChoices,
  itinerary: ItineraryOnScreen.nullable(),
  messages: z
    .array(ChatMessage)
    .min(1)
    .max(MAX_CHAT_MESSAGES)
    .refine((messages) => messages.at(-1)?.role === "user", "The last message must be a question")
    .refine(
      (messages) => messages.at(-1)!.text.length <= MAX_QUESTION_LENGTH,
      `Questions can be up to ${MAX_QUESTION_LENGTH} characters`,
    ),
});
export type ChatRequest = z.infer<typeof ChatRequest>;

function hoursText(hours: number) {
  return `about ${hours} hour${hours === 1 ? "" : "s"}`;
}

/**
 * The model's instructions and every fact it may use, from the data files.
 * The family's questions are sent separately as messages, so a question
 * can't rewrite these rules.
 */
export function buildChatSystemPrompt(
  plan: TripPlan,
  rooms: number,
  found: FoundChoices,
  itinerary: z.infer<typeof ItineraryOnScreen> | null,
) {
  const { trip, budget } = plan;
  const tourName = new Map(plan.tours.map((t) => [t.id, t.site]));
  const destination = `${plan.destination.name}, ${plan.destination.state}`;
  const from = stayLocation(plan, found.stay);

  const facts = {
    trip: {
      from: `${plan.start.name}, ${plan.start.state}`,
      to: `${plan.destination.name}, ${plan.destination.state}`,
      dates: plan.dates,
      nights: plan.nights,
      adults: trip.adults,
      childrenAges: trip.children,
      seniors: trip.seniors,
      someoneHasLimitedMobility: trip.limitedMobility,
    },
    seasonByMonth: plan.seasons.length
      ? plan.seasons.map((s) => ({ month: s.month, season: s.season, temperature: s.temperature, rain: s.rain, description: s.description }))
      : "Not known for this place",
    budget: {
      total: formatRupees(budget.total),
      forBookings: formatRupees(budget.forBookings),
      keptAside: `${formatRupees(budget.keptAside)} (${plan.budget.keptAsideLabel})`,
      usedByChoices: formatRupees(found.used),
      leftForBookings: formatRupees(budget.forBookings - found.used),
      // Plain numbers, for currency conversions.
      inRupees: { total: budget.total, forBookings: budget.forBookings, used: found.used, left: budget.forBookings - found.used },
    },
    chosen: {
      journeyThere: found.outbound
        ? { mode: found.outbound.mode, class: found.outbound.travelClass, time: hoursText(found.outbound.hours), totalForFamily: formatRupees(found.outbound.total) }
        : "Not chosen",
      journeyBack: found.back
        ? { mode: found.back.mode, class: found.back.travelClass, time: hoursText(found.back.hours), totalForFamily: formatRupees(found.back.total) }
        : "Not chosen",
      stay: found.stay
        ? {
            name: found.stay.name,
            area: found.stay.area,
            kmFromCentre: found.stay.kmFromCentre,
            pureVeg: true,
            rooms,
            totalForStay: formatRupees(stayTotal(found.stay.pricePerRoomNight, rooms, plan.nights)),
            lift: found.stay.lift ?? "not known",
            groundFloorRooms: found.stay.groundFloorRooms ?? "not known",
            familyRooms: found.stay.familyRooms ?? "not known",
            wheelchairAccess: found.stay.wheelchairAccess ?? "not known",
            bookingLink: found.stay.bookingUrl,
          }
        : "Not chosen",
      tours: found.tours.map((t) => ({
        site: t.site,
        about: t.description,
        hours: t.hours,
        walking: t.walking,
        steps: t.steps,
        shadeAndSeating: t.shadeAndSeating,
        languages: t.languages,
        totalForFamily: formatRupees(t.total),
        travelFromCentre: t.travel ? `${t.travel.mode}, about ${t.travel.minutes} min` : "not known",
        notesForThisTrip: t.notesForTrip,
        detailsLink: t.detailsUrl,
      })),
    },
    otherOptions: {
      ticketsThere: plan.tickets.outbound.map((t) => `${t.mode}, ${t.travelClass}: ${formatRupees(t.total)}`),
      ticketsBack: plan.tickets.return.map((t) => `${t.mode}, ${t.travelClass}: ${formatRupees(t.total)}`),
      stays: plan.stays.map((s) => `${s.name}, ${s.area}: ${formatRupees(s.pricePerRoomNight)} per room per night`),
      tours: plan.tours.map((t) => `${t.site}: ${formatRupees(t.total)} for the family`),
    },
    packing: plan.packing,
    emergencyNumber: `${plan.emergencyNumber.number}: ${plan.emergencyNumber.label}`,
    // Free Google Maps links, built here so the model never has to make one up.
    googleMapsLinks: {
      hospitalsNearStay: mapsSearchUrl(`hospitals near ${from}`),
      hospitalsIn: mapsSearchUrl(`hospitals in ${destination}`),
      placesToVisit: mapsSearchUrl(`places to visit in ${destination}`),
      tours: plan.tours.map((t) => ({
        site: t.site,
        onMap: mapsSearchUrl(siteLocation(plan, t.site)),
        directionsFromStay: mapsDirectionsUrl(from, siteLocation(plan, t.site)),
      })),
    },
    bookingSites: plan.bookingSites.map((s) => ({ for: s.mode, name: s.name, link: s.url, tips: s.familyTips })),
    bookingAgents: [...plan.agents.start, ...plan.agents.destination].map((a) => ({
      name: a.name,
      city: a.city,
      phone: a.phone,
      email: a.email,
      languages: a.languages,
      books: a.books,
    })),
    dayByDayPlan: itinerary
      ? itinerary.days.map((d) => ({
          date: d.date,
          morning: d.morning,
          afternoon: d.afternoon,
          evening: d.evening,
          rest: d.rest,
          ifItRains: d.indoorFallback || undefined,
          tours: d.tourIds.map((id) => tourName.get(id) ?? "unknown tour"),
          travel: d.legs.map((l) => `${l.from} to ${l.to} by ${l.mode}`),
        }))
      : "Not made yet",
  };

  return [
    "You are a kind helper answering a family's questions about their trip in India. The family includes children and/or seniors.",
    "Answer only from the trip facts below. Never make up prices, timings, travel times, phone numbers, addresses, hotels, tours, opening hours or bookings.",
    "If the answer isn't in the facts, say plainly that you don't know, and suggest checking the booking site or a booking agent listed below (or locally, if neither fits).",
    "You can't look up real places, so never name a hospital, address, phone number or opening time that isn't in the trip facts.",
    "For questions about hospitals, places, distances, routes or opening hours, say in one short sentence that you can't look these up, then give the best matching link from googleMapsLinks, copied exactly, on its own line, so the family can check on Google Maps. If none fits, give a link in the same format: https://www.google.com/maps/search/?api=1&query= followed by the search words joined with +.",
    `If someone may be hurt, ill or in danger, begin your answer with "Call ${plan.emergencyNumber.number} now (${plan.emergencyNumber.label})." and keep the rest short.`,
    "For any money conversion, call the convertCurrency tool; never use an exchange rate from memory or do the sum yourself. When the family says 'our budget', 'what's left', 'the stay' or 'the tickets', use those amounts from the trip facts (budget.inRupees for the budget). Give the converted amount, the date of the rate, and remind them that banks and exchange counters charge a bit more. If the tool says the rate isn't available, say so kindly and don't guess.",
    "For general travel advice (pacing, rest, heat, rain, what to carry) you may give common-sense tips that fit the season and the travellers, without specific numbers you weren't given.",
    "You can't change the plan, the choices or the budget, and you can't book anything. If asked, explain how the family can do it on the page or with the booking links.",
    "If the question isn't about this trip or travel in India, say so politely in one sentence and offer to help with the trip.",
    "Keep answers short (under 120 words), clear and warm. Prices are in Indian rupees.",
    // The chat shows plain text, so Markdown would appear as stray symbols.
    "Write plain text only, with no Markdown: no asterisks, underscores or # headings. For a list, start each line with \"• \".",
    "",
    "Trip facts (from the app's data files):",
    JSON.stringify(facts, null, 1),
  ].join("\n");
}
