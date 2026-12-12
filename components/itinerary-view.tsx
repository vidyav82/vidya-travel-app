"use client";

import { useState } from "react";
import { formatDay } from "@/lib/dates";
import type { Itinerary, ItineraryChoices } from "@/lib/itinerary";
import type { TripPlan } from "@/lib/trip-plan";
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

/** "Plan my days": asks the server for a day-by-day plan from the choices. */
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

  return (
    <section aria-labelledby="itinerary-title" className={`${card} text-left`}>
      <h2 id="itinerary-title" className={sectionTitle}>
        🗓️ Your day-by-day plan
      </h2>
      <p className="mt-1 text-sm text-white/60">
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
              <li key={day.date} className="rounded-xl border border-white/15 bg-slate-950/30 p-4">
                <h3 className="font-semibold text-amber-200">
                  Day {index + 1} · {formatDay(day.date)}
                </h3>
                <dl className="mt-2 grid gap-x-4 gap-y-1 text-sm text-white/85 sm:grid-cols-[7rem_1fr]">
                  <dt className="text-white/55">Morning</dt>
                  <dd>{day.morning}</dd>
                  <dt className="text-white/55">Afternoon</dt>
                  <dd>{day.afternoon}</dd>
                  <dt className="text-white/55">Evening</dt>
                  <dd>{day.evening}</dd>
                  <dt className="text-white/55">Rest</dt>
                  <dd>{day.rest}</dd>
                  {day.indoorFallback.trim() && (
                    <>
                      <dt className="text-white/55">If it rains</dt>
                      <dd>{day.indoorFallback}</dd>
                    </>
                  )}
                </dl>
                {day.tourIds.length > 0 && (
                  <p className="mt-2 text-sm text-white/85">
                    🏛️ Tours: {day.tourIds.map((id) => state.tourNames[id] ?? id).join(", ")}
                  </p>
                )}
                {day.legs.length > 0 && (
                  <ul className="mt-2 space-y-0.5 text-sm text-white/75">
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
  );
}
