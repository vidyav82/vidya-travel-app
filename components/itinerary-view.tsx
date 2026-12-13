"use client";

import { useState } from "react";
import { formatDay } from "@/lib/dates";
import type { Itinerary, ItineraryChoices } from "@/lib/itinerary";
import type { TripPlan } from "@/lib/trip-plan";
import { TripChat } from "@/components/trip-chat";
import { card, errorBox, primaryButton, sectionTitle } from "@/components/ui";

const MODE_NAMES: Record<string, string> = {
  train: "Train",
  bus: "Bus",
  flight: "Flight",
  "private-car": "Car",
  "shared-cab": "Shared cab",
  "auto-rickshaw": "Auto-rickshaw",
  taxi: "Taxi",
  walk: "Walk",
};

type State =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "done"; itinerary: Itinerary; tourNames: Record<string, string> }
  | { status: "error"; message: string };

function duration(minutes: number) {
  if (minutes < 60) return `about ${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `about ${h} h${m ? ` ${m} min` : ""}`;
}

/**
 * "Plan my days": asks the server for a day-by-day plan from the choices.
 * Once the plan is ready, the "Ask about my trip" chat sits beside it on
 * large screens and below it on phones.
 */
export function ItineraryView({ plan, choices }: { plan: TripPlan; choices: ItineraryChoices }) {
  const [state, setState] = useState<State>({ status: "idle" });

  async function makePlan() {
    setState({ status: "loading" });
    try {
      const res = await fetch("/api/itinerary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ trip: plan.trip, choices }),
      });
      const data = await res.json();
      if (!res.ok || !data.itinerary) {
        setState({ status: "error", message: data.error ?? "Something went wrong. Try again." });
        return;
      }
      const tourNames = Object.fromEntries(
        (data.tours as { id: string; site: string }[]).map((t) => [t.id, t.site]),
      );
      setState({ status: "done", itinerary: data.itinerary, tourNames });
    } catch {
      setState({ status: "error", message: "Couldn't reach the server. Is it running?" });
    }
  }

  const done = state.status === "done";

  return (
    <div
      className={
        done
          ? "space-y-6 lg:grid lg:max-w-none lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start lg:gap-6 lg:space-y-0"
          : undefined
      }
    >
      <section aria-labelledby="itinerary-title" className={`${card} text-left`}>
        <h2 id="itinerary-title" className={sectionTitle}>
          🗓️ Your day-by-day plan
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Built from your chosen tickets, stay and tours, at a gentle pace for the season. It adds no new bookings.
        </p>

        {state.status !== "done" && (
          <button type="button" onClick={makePlan} disabled={state.status === "loading"} className={`${primaryButton} mt-4`}>
            {state.status === "loading" ? "Planning…" : state.status === "error" ? "Try again" : "Plan my days"}
          </button>
        )}

        <div aria-live="polite">
          {state.status === "error" && <p className={`${errorBox} mt-4`}>{state.message}</p>}

          {state.status === "done" && (
            <ol className="mt-4 space-y-4">
              {state.itinerary.days.map((day, index) => (
                <li key={day.date} className="rounded-xl border border-slate-200 bg-white/70 p-4">
                  <h3 className="font-semibold text-amber-800">
                    Day {index + 1} · {formatDay(day.date)}
                  </h3>
                  <dl className="mt-2 grid gap-x-4 gap-y-1 text-sm text-slate-800 sm:grid-cols-[7rem_1fr]">
                    <dt className="text-slate-600">Morning</dt>
                    <dd>{day.morning}</dd>
                    <dt className="text-slate-600">Afternoon</dt>
                    <dd>{day.afternoon}</dd>
                    <dt className="text-slate-600">Evening</dt>
                    <dd>{day.evening}</dd>
                    <dt className="text-slate-600">Rest</dt>
                    <dd>{day.rest}</dd>
                    {day.indoorFallback.trim() && (
                      <>
                        <dt className="text-slate-600">If it rains</dt>
                        <dd>{day.indoorFallback}</dd>
                      </>
                    )}
                  </dl>
                  {day.tourIds.length > 0 && (
                    <p className="mt-2 text-sm text-slate-800">
                      🏛️ Tours: {day.tourIds.map((id) => state.tourNames[id] ?? id).join(", ")}
                    </p>
                  )}
                  {day.legs.length > 0 && (
                    <ul className="mt-2 space-y-0.5 text-sm text-slate-700">
                      {day.legs.map((leg, i) => (
                        <li key={i}>
                          🚗 {leg.from} → {leg.to}: {MODE_NAMES[leg.mode] ?? leg.mode},{" "}
                          {leg.minutes === null ? "travel time not known, please check locally" : duration(leg.minutes)}
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ol>
          )}
        </div>
      </section>

      {done && (
        // Sticky below the budget tracker, so the chat stays in view while scrolling the days.
        <div className="lg:sticky lg:top-32">
          <TripChat plan={plan} choices={choices} itinerary={state.itinerary} />
        </div>
      )}
    </div>
  );
}
