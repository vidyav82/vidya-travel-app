import { overBudgetBy } from "@/lib/budget";
import type { TourOption, TripPlan } from "@/lib/trip-plan";
import { OptionCard } from "@/components/option-card";
import { card, linkButton, notice, sectionTitle } from "@/components/ui";

const LOCAL_MODE_NAMES = {
  "private-car": "Car",
  "auto-rickshaw": "Auto-rickshaw",
  taxi: "Taxi",
  walk: "Walk",
} as const;

type Props = {
  plan: TripPlan;
  tourIds: string[];
  used: number;
  onToggle: (id: string) => void;
};

function suitability(tour: TourOption, limitedMobility: boolean) {
  const notes = [
    `Walking: ${tour.walking}`,
    tour.steps ? "many steps or climbs" : "few steps",
    tour.shadeAndSeating ? "shade and seating" : "little shade or seating",
  ];
  const hard = tour.walking === "a lot" || tour.steps;
  return { text: notes.join(" · "), warn: limitedMobility && hard };
}

/** Guided tours of historic places near the destination, open on the travel dates. */
export function TourOptions({ plan, tourIds, used, onToggle }: Props) {
  const atLimit = tourIds.length >= plan.maxTours;
  return (
    <section aria-labelledby="tours-title" className={`${card} text-left`}>
      <h2 id="tours-title" className={sectionTitle}>
        🏛️ Guided tours near {plan.destination.name}
      </h2>
      <p className="mt-1 text-sm text-slate-600">
        Choose up to {plan.maxTours} tour{plan.maxTours === 1 ? "" : "s"} for your {plan.dates.length}-day trip.
      </p>

      {plan.tours.length === 0 ? (
        <p className={`${notice} mt-3`}>
          We don&apos;t have guided tours for {plan.destination.name} on these dates yet.
        </p>
      ) : (
        <ul className="mt-3 space-y-3">
          {plan.tours.map((tour) => {
            const chosen = tourIds.includes(tour.id);
            const fit = suitability(tour, plan.trip.limitedMobility);
            const travellers = plan.trip.adults + plan.trip.children.length + plan.trip.seniors;
            const base = tour.pricePerGroup !== undefined ? "for your group (private guide)" : `for ${travellers} traveller${travellers === 1 ? "" : "s"}`;
            return (
              <OptionCard
                key={tour.id}
                title={`${tour.site} · ${tour.hours} h`}
                tag={tour.tag}
                total={tour.total}
                totalNote={
                  tour.adultPriceUsedFor.length > 0
                    ? `${base} (adult price used for ${tour.adultPriceUsedFor.join(" and ")})`
                    : base
                }
                lastChecked={tour.lastChecked}
                chosen={chosen}
                overBy={overBudgetBy(tour.total, used, plan.budget.forBookings)}
                blockedReason={atLimit ? `You've chosen the most tours that fit in ${plan.dates.length} days` : undefined}
                onToggle={() => onToggle(tour.id)}
              >
                <p>{tour.description}</p>
                <p>Languages: {tour.languages.join(", ")}</p>
                <p>
                  {tour.travel
                    ? `Getting there: ${LOCAL_MODE_NAMES[tour.travel.mode]}, about ${tour.travel.minutes} min each way`
                    : "Getting there: travel time not known, please check locally"}
                </p>
                <p className={fit.warn ? "font-medium text-amber-800" : undefined}>
                  {fit.warn && "⚠️ "}
                  {fit.text}
                </p>
                {tour.notesForTrip.map((note) => (
                  <p key={note} className="text-sky-800">
                    🌦️ {note}
                  </p>
                ))}
                <a href={tour.detailsUrl} target="_blank" rel="noopener noreferrer" className={linkButton}>
                  Details ↗
                </a>
              </OptionCard>
            );
          })}
        </ul>
      )}
    </section>
  );
}
