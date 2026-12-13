import { agentsIn, type BookingAgent } from "@/lib/data/agents";
import { BOOKING_SITES, type BookingSite } from "@/lib/data/booking-sites";
import { BUDGET_RULES } from "@/lib/data/budget-rules";
import { findCity, type City } from "@/lib/data/cities";
import { faresFor, type Fare } from "@/lib/data/fares";
import { EMERGENCY_KIT, PACKING_GUIDE, type EmergencyKit } from "@/lib/data/packing";
import { seasonsFor, type SeasonEntry } from "@/lib/data/seasons";
import { staysAt, type Stay } from "@/lib/data/stays";
import { toursAt, type Tour } from "@/lib/data/tours";
import { travelTime, type LocalMode } from "@/lib/data/travel-times";
import { splitBudget, sumCosts, type BudgetSplit } from "@/lib/budget";
import { datesBetween, monthsBetween, todayInIndia, tripDays } from "@/lib/dates";
import type { ItineraryChoices } from "@/lib/itinerary";
import { buildPackingList } from "@/lib/packing";
import { maxTours, priceForGroup, stayTotal, suggestRooms, type GroupPrice } from "@/lib/pricing";
import { checkTripRequest, type FieldErrors, type TripRequest } from "@/lib/trip-request";

/**
 * Server only: turns a checked trip request into everything the planner
 * shows, using the data files. Never calls the model.
 */

export type PlaceSummary = Pick<City, "id" | "name" | "state">;
export type TicketOption = Fare & GroupPrice;
export type TourOption = Tour &
  GroupPrice & {
    travel: { mode: LocalMode; minutes: number } | null;
    notesForTrip: string[];
  };

export type TripPlan = {
  trip: TripRequest;
  start: PlaceSummary;
  destination: PlaceSummary;
  dates: string[];
  nights: number;
  budget: BudgetSplit & { keptAsideLabel: string };
  seasons: SeasonEntry[];
  packing: ReturnType<typeof buildPackingList>;
  tickets: { outbound: TicketOption[]; return: TicketOption[] };
  bookingSites: BookingSite[];
  agents: { start: BookingAgent[]; destination: BookingAgent[] };
  stays: Stay[];
  suggestedRooms: number;
  tours: TourOption[];
  maxTours: number;
  /** The cheapest tickets and stay together, when any are in the data. */
  cheapestBookings: number | null;
  emergencyNumber: EmergencyKit["emergencyNumber"];
};

export type CheckedTrip =
  | { ok: true; trip: TripRequest; start: City; destination: City }
  | { ok: false; errors: FieldErrors };

const NOT_IN_INDIA = "We couldn't find this place in India. Check the spelling.";

/** Checks the request and matches both cities to Indian places. */
export function checkTrip(input: unknown): CheckedTrip {
  const checked = checkTripRequest(input, todayInIndia());
  if (!checked.ok) return checked;
  const { trip } = checked;
  const start = findCity(trip.startCity);
  const destination = findCity(trip.destination);
  const errors: FieldErrors = {};
  if (!start) errors.startCity = NOT_IN_INDIA;
  if (!destination) errors.destination = NOT_IN_INDIA;
  if (start && destination && start.id === destination.id) {
    errors.destination = "Pick a destination different from your start city";
  }
  if (!start || !destination || errors.destination) return { ok: false, errors };
  return { ok: true, trip, start, destination };
}

function summary(city: City): PlaceSummary {
  return { id: city.id, name: city.name, state: city.state };
}

function ticketOptions(trip: TripRequest, fromId: string, toId: string): TicketOption[] {
  return faresFor(fromId, toId)
    .map((fare) => {
      const price =
        fare.mode === "private-car"
          ? { total: fare.adultFare, adultPriceUsedFor: [] } // priced per vehicle
          : priceForGroup(trip, { adult: fare.adultFare, child: fare.childFare, senior: fare.seniorFare });
      return { ...fare, ...price };
    })
    .sort((a, b) => a.total - b.total);
}

function tourOptions(trip: TripRequest, destinationId: string, seasons: SeasonEntry[]): TourOption[] {
  const months = monthsBetween(trip.startDate, trip.endDate);
  return toursAt(destinationId, months)
    .map((tour) => {
      const price =
        tour.pricePerGroup !== undefined
          ? { total: tour.pricePerGroup, adultPriceUsedFor: [] }
          : priceForGroup(trip, {
              adult: tour.pricePerPerson ?? 0,
              child: tour.childPrice,
              senior: tour.seniorPrice,
            });
      const time = travelTime(destinationId, tour.id);
      const notesForTrip = [...new Set(seasons.map((s) => tour.seasonNotes?.[s.season]))].filter(
        (note): note is string => Boolean(note),
      );
      return {
        ...tour,
        ...price,
        travel: time ? { mode: time.mode, minutes: time.minutes } : null,
        notesForTrip,
      };
    })
    .sort((a, b) => a.total - b.total);
}

export function buildTripPlan(trip: TripRequest, start: City, destination: City): TripPlan {
  const days = tripDays(trip.startDate, trip.endDate);
  const nights = days - 1;
  const seasons = seasonsFor(destination.region, trip.startDate, trip.endDate);
  const tickets = {
    outbound: ticketOptions(trip, start.id, destination.id),
    return: ticketOptions(trip, destination.id, start.id),
  };
  const stays = nights > 0 ? staysAt(destination.id, trip.limitedMobility) : [];
  const suggestedRooms = suggestRooms(trip, BUDGET_RULES.travellersPerRoom);

  const cheapestParts = [
    tickets.outbound[0]?.total,
    tickets.return[0]?.total,
    stays.length > 0
      ? Math.min(...stays.map((stay) => stayTotal(stay.pricePerRoomNight, suggestedRooms, nights)))
      : undefined,
  ].filter((part): part is number => part !== undefined);

  return {
    trip,
    start: summary(start),
    destination: summary(destination),
    dates: datesBetween(trip.startDate, trip.endDate),
    nights,
    budget: {
      ...splitBudget(trip.totalBudget, BUDGET_RULES.keptAsideShare),
      keptAsideLabel: BUDGET_RULES.keptAsideLabel,
    },
    seasons,
    packing: buildPackingList(seasons, trip, PACKING_GUIDE, EMERGENCY_KIT),
    tickets,
    bookingSites: BOOKING_SITES,
    agents: { start: agentsIn(start.id), destination: agentsIn(destination.id) },
    stays,
    suggestedRooms,
    tours: tourOptions(trip, destination.id, seasons),
    maxTours: maxTours(days, BUDGET_RULES.maxToursPerDay, BUDGET_RULES.maxToursOnTravelDay),
    cheapestBookings: cheapestParts.length > 0 ? cheapestParts.reduce((a, b) => a + b, 0) : null,
    emergencyNumber: EMERGENCY_KIT.emergencyNumber,
  };
}

export type FoundChoices = {
  outbound: TicketOption | undefined;
  back: TicketOption | undefined;
  stay: Stay | undefined;
  tours: TourOption[];
  /** What the chosen options cost together, in rupees. */
  used: number;
};

/**
 * Looks up the family's chosen ids among this trip's options, so prices and
 * names always come from the data files, never from the browser. Returns an
 * error message if a choice isn't available or the choices are over budget.
 */
export function findChoices(
  plan: TripPlan,
  choices: ItineraryChoices,
): { ok: true; found: FoundChoices } | { ok: false; error: string } {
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
    return { ok: false, error: "Some choices are no longer available. Please choose again." };
  }
  const chosenTours = tours.filter((t) => t !== undefined);
  const used = sumCosts([
    outbound?.total ?? 0,
    back?.total ?? 0,
    stay ? stayTotal(stay.pricePerRoomNight, choices.rooms, plan.nights) : 0,
    ...chosenTours.map((t) => t.total),
  ]);
  if (used > plan.budget.forBookings) {
    return { ok: false, error: "Your choices are over budget. Please change them." };
  }
  return { ok: true, found: { outbound, back, stay, tours: chosenTours, used } };
}
