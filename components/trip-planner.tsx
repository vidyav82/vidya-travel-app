"use client";

import { useState } from "react";
import { formatRupees, sumCosts } from "@/lib/budget";
import { stayTotal } from "@/lib/pricing";
import type { FieldErrors, TripRequest } from "@/lib/trip-request";
import type { Itinerary } from "@/lib/itinerary";
import type { TripPlan } from "@/lib/trip-plan";
import { BookingAgents } from "@/components/booking-agents";
import { BudgetTracker } from "@/components/budget-tracker";
import { ItineraryView } from "@/components/itinerary-view";
import { MapsLinks } from "@/components/maps-links";
import { TripChat } from "@/components/trip-chat";
import { PackingList } from "@/components/packing-list";
import { StayOptions } from "@/components/stay-options";
import { TicketOptions } from "@/components/ticket-options";
import { TourOptions } from "@/components/tour-options";
import { TripForm, type CityOption } from "@/components/trip-form";
import { TripSummary, describeTravellers, describeTrip } from "@/components/trip-summary";
import { errorBox, notice } from "@/components/ui";

type Choices = {
  outboundId: string | null;
  returnId: string | null;
  stayId: string | null;
  rooms: number;
  tourIds: string[];
};

const NO_CHOICES: Choices = { outboundId: null, returnId: null, stayId: null, rooms: 1, tourIds: [] };

/** Cost of each chosen option, looked up in the plan. */
function costs(plan: TripPlan, choices: Choices) {
  const stay = plan.stays.find((s) => s.id === choices.stayId);
  return {
    outbound: plan.tickets.outbound.find((t) => t.id === choices.outboundId)?.total ?? 0,
    return: plan.tickets.return.find((t) => t.id === choices.returnId)?.total ?? 0,
    stay: stay ? stayTotal(stay.pricePerRoomNight, choices.rooms, plan.nights) : 0,
    tours: sumCosts(plan.tours.filter((t) => choices.tourIds.includes(t.id)).map((t) => t.total)),
  };
}

/** The trip details a family can paste into a message to a booking agent. */
function tripDetailsText(plan: TripPlan, choices: Choices) {
  const outbound = plan.tickets.outbound.find((t) => t.id === choices.outboundId);
  const back = plan.tickets.return.find((t) => t.id === choices.returnId);
  const stay = plan.stays.find((s) => s.id === choices.stayId);
  const lines = [
    "Hello, I'd like help booking this family trip:",
    describeTrip(plan),
    `Travellers: ${describeTravellers(plan.trip)}${plan.trip.limitedMobility ? " (someone has limited mobility)" : ""}`,
  ];
  if (outbound) lines.push(`Going: ${outbound.mode}, ${outbound.travelClass}`);
  if (back) lines.push(`Returning: ${back.mode}, ${back.travelClass}`);
  if (stay) lines.push(`Stay: ${stay.name}, ${stay.area} (${choices.rooms} room${choices.rooms === 1 ? "" : "s"})`);
  lines.push(`Budget for bookings: about ${formatRupees(plan.budget.forBookings)}`);
  return lines.join("\n");
}

/** Holds the trip, the family's choices and the budget, and shows every section. */
export function TripPlanner({ cities }: { cities: CityOption[] }) {
  const [plan, setPlan] = useState<TripPlan | null>(null);
  const [choices, setChoices] = useState<Choices>(NO_CHOICES);
  const [loading, setLoading] = useState(false);
  const [serverErrors, setServerErrors] = useState<FieldErrors>({});
  const [failure, setFailure] = useState<string | null>(null);
  const [roomsMessage, setRoomsMessage] = useState<string | null>(null);
  // Counts planned trips, so a new trip starts a fresh chat and day-by-day plan.
  const [planNumber, setPlanNumber] = useState(0);
  const [madePlan, setMadePlan] = useState<{ forChoices: string; itinerary: Itinerary } | null>(null);

  async function submit(trip: TripRequest) {
    setLoading(true);
    setFailure(null);
    try {
      const res = await fetch("/api/trip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(trip),
      });
      const data = await res.json();
      if (!res.ok) {
        setServerErrors(data.errors ?? {});
        if (!data.errors) setFailure("Something went wrong. Try again.");
        return;
      }
      const next = data as TripPlan;
      setServerErrors({});
      setPlan(next);
      setPlanNumber((n) => n + 1);
      setChoices({ ...NO_CHOICES, rooms: next.suggestedRooms });
      setRoomsMessage(null);
    } catch {
      setFailure("Couldn't reach the server. Is it running?");
    } finally {
      setLoading(false);
    }
  }

  const spent = plan ? costs(plan, choices) : null;
  const used = spent ? sumCosts(Object.values(spent)) : 0;

  function changeRooms(rooms: number) {
    if (!plan) return;
    const next = { ...choices, rooms };
    const nextUsed = sumCosts(Object.values(costs(plan, next)));
    if (choices.stayId && nextUsed > plan.budget.forBookings) {
      setRoomsMessage(`${rooms} rooms would take you over budget. Choose a cheaper stay first.`);
      return;
    }
    setRoomsMessage(null);
    setChoices(next);
  }

  // The day-by-day plan the chat may use: only the one made for this trip and these choices.
  const choicesKey = `${planNumber}:${JSON.stringify(choices)}`;
  const itinerary = madePlan?.forChoices === choicesKey ? madePlan.itinerary : null;

  // The form keeps the reading width. Once a trip is planned, the chat sits in
  // a right-hand column on large screens and right after the summary on phones.
  return (
    <div className="space-y-6">
      <div className="mx-auto max-w-3xl space-y-6">
        <TripForm cities={cities} loading={loading} serverErrors={serverErrors} onSubmit={submit} />
        {failure && <p className={errorBox}>{failure}</p>}
      </div>

      {plan && (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start">
          <div className="lg:col-start-1 lg:row-start-1">
            <TripSummary plan={plan} />
          </div>
          <aside className="lg:sticky lg:top-4 lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <TripChat key={planNumber} plan={plan} choices={choices} itinerary={itinerary} />
          </aside>
          <div className="space-y-6 lg:col-start-1 lg:row-start-2">
            <BudgetTracker budget={plan.budget} used={used} />
            {plan.cheapestBookings !== null && plan.cheapestBookings > plan.budget.forBookings && (
              <p className={`${notice} text-left`}>
                The cheapest options we have cost about {formatRupees(plan.cheapestBookings)} together, more than your{" "}
                {formatRupees(plan.budget.forBookings)} for bookings. Try a bigger budget or fewer days.
              </p>
            )}
            <PackingList plan={plan} />
            <MapsLinks plan={plan} stayId={choices.stayId} />
            <TicketOptions
              plan={plan}
              outboundId={choices.outboundId}
              returnId={choices.returnId}
              used={used}
              onChoose={(direction, id) =>
                setChoices((c) => (direction === "outbound" ? { ...c, outboundId: id } : { ...c, returnId: id }))
              }
            />
            <BookingAgents plan={plan} tripDetails={tripDetailsText(plan, choices)} />
            <StayOptions
              plan={plan}
              stayId={choices.stayId}
              rooms={choices.rooms}
              used={used}
              roomsMessage={roomsMessage}
              onChoose={(id) => setChoices((c) => ({ ...c, stayId: id }))}
              onRooms={changeRooms}
            />
            <TourOptions
              plan={plan}
              tourIds={choices.tourIds}
              used={used}
              onToggle={(id) =>
                setChoices((c) => ({
                  ...c,
                  tourIds: c.tourIds.includes(id) ? c.tourIds.filter((t) => t !== id) : [...c.tourIds, id],
                }))
              }
            />
            <ItineraryView
              key={choicesKey}
              plan={plan}
              choices={choices}
              onPlan={(made) => setMadePlan({ forChoices: choicesKey, itinerary: made })}
            />
          </div>
        </div>
      )}
    </div>
  );
}
