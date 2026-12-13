import { formatDateRange } from "@/lib/dates";
import type { TripPlan } from "@/lib/trip-plan";
import { card } from "@/components/ui";

function plural(count: number, word: string) {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}

/** "2 adults, 2 children (5, 9), 1 senior" */
export function describeTravellers(trip: TripPlan["trip"]) {
  const parts: string[] = [];
  if (trip.adults > 0) parts.push(plural(trip.adults, "adult"));
  if (trip.children.length > 0) {
    parts.push(`${trip.children.length} ${trip.children.length === 1 ? "child" : "children"} (${trip.children.join(", ")})`);
  }
  if (trip.seniors > 0) parts.push(plural(trip.seniors, "senior"));
  return parts.join(", ");
}

/** "Bengaluru → Mysuru, 18–21 Dec 2026 (4 days, 3 nights)" */
export function describeTrip(plan: TripPlan) {
  const days = plan.dates.length;
  return `${plan.start.name} → ${plan.destination.name}, ${formatDateRange(plan.trip.startDate, plan.trip.endDate)} (${plural(days, "day")}, ${plural(plan.nights, "night")})`;
}

export function TripSummary({ plan }: { plan: TripPlan }) {
  return (
    <section aria-label="Your trip" className={`${card} text-left`}>
      <p className="text-base font-semibold text-slate-900">{describeTrip(plan)}</p>
      <p className="mt-1 text-sm text-slate-700">
        {describeTravellers(plan.trip)}
        {plan.trip.limitedMobility && " · someone has limited mobility"}
      </p>
      <p className="mt-1 text-xs text-slate-500">
        {plan.start.state} → {plan.destination.state}
      </p>
    </section>
  );
}
