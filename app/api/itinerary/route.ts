import { google } from "@ai-sdk/google";
import { generateText, Output } from "ai";
import { z } from "zod";
import { BUDGET_RULES } from "@/lib/data/budget-rules";
import { travelTime } from "@/lib/data/travel-times";
import { sumCosts } from "@/lib/budget";
import {
  MISSING_KEY_MESSAGE,
  describeGeminiError,
  hasGeminiKey,
} from "@/lib/gemini-errors";
import {
  ItineraryChoices,
  ItineraryFromModel,
  finishItinerary,
  type DayRules,
  type KnownLeg,
} from "@/lib/itinerary";
import { GEMINI_MODEL } from "@/lib/model";
import { stayTotal } from "@/lib/pricing";
import { buildTripPlan, checkTrip } from "@/lib/trip-plan";

/**
 * POST /api/itinerary
 *
 * Builds a day-by-day plan from the tickets, stay and tours the family
 * chose. Every choice is looked up again in the data files (the browser's
 * prices and names are never trusted), then the model arranges them and the
 * server fills in travel times and checks the family rules.
 */

const Body = z.object({ trip: z.unknown(), choices: ItineraryChoices });

const FAILED = "We couldn't make a plan this time. Please try again.";

export async function POST(request: Request) {
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: FAILED }, { status: 400 });

  const checked = checkTrip(parsed.data.trip);
  if (!checked.ok) {
    return Response.json({ error: "Please check the trip form and try again." }, { status: 400 });
  }
  const { trip, start, destination } = checked;
  const plan = buildTripPlan(trip, start, destination);
  const { choices } = parsed.data;

  // Look up each choice among the options for this trip.
  const outbound = plan.tickets.outbound.find((t) => t.id === choices.outboundId);
  const back = plan.tickets.return.find((t) => t.id === choices.returnId);
  const stay = plan.stays.find((s) => s.id === choices.stayId);
  const tours = choices.tourIds.map((id) => plan.tours.find((t) => t.id === id));
  if (
    (choices.outboundId && !outbound) ||
    (choices.returnId && !back) ||
    (choices.stayId && !stay) ||
    tours.some((t) => !t) ||
    new Set(choices.tourIds).size !== choices.tourIds.length ||
    choices.tourIds.length > plan.maxTours
  ) {
    return Response.json({ error: "Some choices are no longer available. Please choose again." }, { status: 400 });
  }
  const chosenTours = tours.filter((t) => t !== undefined);
  const used = sumCosts([
    outbound?.total ?? 0,
    back?.total ?? 0,
    stay ? stayTotal(stay.pricePerRoomNight, choices.rooms, plan.nights) : 0,
    ...chosenTours.map((t) => t.total),
  ]);
  if (used > plan.budget.forBookings) {
    return Response.json({ error: "Your choices are over budget. Please change them." }, { status: 400 });
  }

  if (!hasGeminiKey()) {
    return Response.json({ error: MISSING_KEY_MESSAGE }, { status: 503 });
  }

  // Legs the data files know, offered to the model by id.
  const knownLegs: KnownLeg[] = [];
  if (outbound) {
    knownLegs.push({ id: "journey-there", from: start.name, to: destination.name, mode: outbound.mode, minutes: Math.round(outbound.hours * 60) });
  }
  if (back) {
    knownLegs.push({ id: "journey-back", from: destination.name, to: start.name, mode: back.mode, minutes: Math.round(back.hours * 60) });
  }
  const places = [{ id: destination.id, name: `${destination.name} centre` }, ...chosenTours.map((t) => ({ id: t.id, name: t.site }))];
  for (const [i, a] of places.entries()) {
    for (const b of places.slice(i + 1)) {
      const time = travelTime(a.id, b.id);
      if (time) knownLegs.push({ id: `${a.id}--${b.id}`, from: a.name, to: b.name, mode: time.mode, minutes: time.minutes });
    }
  }

  const limits = BUDGET_RULES.familyLimits;
  const first = plan.dates[0];
  const last = plan.dates[plan.dates.length - 1];
  const travelLimit = new Map(
    plan.dates.map((date) => {
      if (date !== first && date !== last) return [date, limits.middleDayTravelMinutes];
      const journeys = (date === first ? outbound?.hours ?? 0 : 0) + (date === last ? back?.hours ?? 0 : 0);
      return [date, Math.max(limits.firstAndLastDayTravelMinutes, Math.round(journeys * 60))];
    }),
  );
  const rainyMonths = new Set(plan.seasons.filter((s) => s.rain).map((s) => s.month));
  const rules: DayRules = {
    dates: plan.dates,
    rainyDates: new Set(plan.dates.filter((d) => rainyMonths.has(Number(d.slice(5, 7))))),
    tourIds: choices.tourIds,
    travelLimit,
  };

  const youngChildren = trip.children.some((age) => age < 6);
  const context = {
    dates: plan.dates,
    from: `${start.name}, ${start.state}`,
    destination: `${destination.name}, ${destination.state}`,
    travellers: {
      adults: trip.adults,
      childrenAges: trip.children,
      seniors: trip.seniors,
      limitedMobility: trip.limitedMobility,
    },
    seasonByMonth: plan.seasons.map((s) => ({ month: s.month, season: s.season, temperature: s.temperature, rain: s.rain, description: s.description })),
    stay: stay ? { name: stay.name, area: stay.area } : "No stay chosen",
    tours: chosenTours.map((t) => ({ id: t.id, site: t.site, hours: t.hours, walking: t.walking, steps: t.steps })),
    knownLegs: knownLegs.map(({ id, from, to, mode, minutes }) => ({ id, from, to, mode, minutes })),
    travelLimitMinutesByDate: Object.fromEntries(travelLimit),
    rainyDates: [...rules.rainyDates],
  };

  const system = [
    "You plan gentle day trips in India for families with children and seniors.",
    "Use only the places, tours and travel legs given. Never invent travel times, prices, hotels, tours or bookings.",
    "Put each given tour on exactly one day, using its id in tourIds. Put no other ids in tourIds.",
    "The first day starts with journey-there (if given); the last day ends with journey-back (if given).",
    "For each leg, set knownLegId to the matching known leg's id, or null if none matches.",
    `Keep each day's travel within its limit, give everyone at least ${limits.minRestMinutes} minutes of rest every day,`,
    youngChildren || trip.seniors > 0 ? `and plan nothing after ${limits.latestActivityHour}:00.` : "and keep evenings relaxed.",
    "In hot months, plan outdoor visits for early morning or evening. On rainy dates, give an indoor fallback; otherwise leave indoorFallback empty.",
    trip.limitedMobility ? "Someone has limited mobility: avoid long walks and many steps." : "",
    "Don't add anything that must be paid for and booked. Free time, walks nearby and meals are fine.",
    "If something is unknown, say so plainly instead of guessing.",
  ].join(" ");

  let prompt = `Plan these days as JSON.\n${JSON.stringify(context, null, 2)}`;
  try {
    for (let attempt = 0; attempt < 2; attempt++) {
      const { output } = await generateText({
        model: google(GEMINI_MODEL),
        system,
        prompt,
        output: Output.object({ schema: ItineraryFromModel }),
        abortSignal: AbortSignal.timeout(45_000),
      });
      const { itinerary, problems } = finishItinerary(output, knownLegs, rules);
      if (problems.length === 0) {
        return Response.json({ itinerary, tours: chosenTours.map((t) => ({ id: t.id, site: t.site })) });
      }
      prompt += `\n\nYour last plan had these problems. Fix them:\n- ${problems.join("\n- ")}`;
    }
    return Response.json({ error: FAILED }, { status: 502 });
  } catch (error) {
    const status = typeof error === "object" && error !== null && "statusCode" in error;
    return Response.json({ error: status ? describeGeminiError(error) : FAILED }, { status: 502 });
  }
}
