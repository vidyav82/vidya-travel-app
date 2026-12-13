import { overBudgetBy } from "@/lib/budget";
import type { TicketOption, TripPlan } from "@/lib/trip-plan";
import { OptionCard } from "@/components/option-card";
import { card, linkButton, notice, sectionTitle } from "@/components/ui";

const MODE_NAMES = {
  train: "Train",
  bus: "Bus",
  flight: "Flight",
  "private-car": "Private car with driver",
  "shared-cab": "Shared cab",
} as const;

type Props = {
  plan: TripPlan;
  outboundId: string | null;
  returnId: string | null;
  used: number;
  onChoose: (direction: "outbound" | "return", id: string | null) => void;
};

function hours(h: number) {
  return Number.isInteger(h) ? `${h} h` : `${h.toFixed(1)} h`;
}

function priceNote(option: TicketOption, travellers: number) {
  const base = option.mode === "private-car" ? "for the car" : `for ${travellers} traveller${travellers === 1 ? "" : "s"}`;
  return option.adultPriceUsedFor.length > 0
    ? `${base} (adult fare used for ${option.adultPriceUsedFor.join(" and ")})`
    : base;
}

/** Ticket options for each direction, with "Book" links to official sites. */
export function TicketOptions({ plan, outboundId, returnId, used, onChoose }: Props) {
  const travellers = plan.trip.adults + plan.trip.children.length + plan.trip.seniors;

  function directionList(direction: "outbound" | "return", options: TicketOption[], chosenId: string | null, from: string, to: string) {
    const chosen = options.find((o) => o.id === chosenId);
    const usedByOthers = used - (chosen?.total ?? 0);
    return (
      <div className="mt-4">
        <h3 className="font-semibold text-slate-900">
          {from} → {to}
        </h3>
        {options.length === 0 ? (
          <p className={`${notice} mt-2`}>
            We don&apos;t have ticket options for {from} → {to} yet. Try a booking agent below.
          </p>
        ) : (
          <ul className="mt-2 space-y-3">
            {options.map((option) => {
              const site = plan.bookingSites.find((s) => s.mode === option.mode);
              return (
                <OptionCard
                  key={option.id}
                  title={`${MODE_NAMES[option.mode]}, ${option.travelClass} · about ${hours(option.hours)}`}
                  tag={option.tag}
                  total={option.total}
                  totalNote={priceNote(option, travellers)}
                  lastChecked={option.lastChecked}
                  chosen={option.id === chosenId}
                  overBy={overBudgetBy(option.total, usedByOthers, plan.budget.forBookings)}
                  onToggle={() => onChoose(direction, option.id === chosenId ? null : option.id)}
                >
                  {site ? (
                    <>
                      <a href={site.url} target="_blank" rel="noopener noreferrer" className={linkButton}>
                        Book on {site.name} ↗
                      </a>
                      {site.familyTips.length > 0 && (
                        <ul className="list-disc space-y-0.5 pl-5">
                          {site.familyTips.map((tip) => (
                            <li key={tip}>{tip}</li>
                          ))}
                        </ul>
                      )}
                    </>
                  ) : (
                    <p>Book with the operator directly, or ask a booking agent below.</p>
                  )}
                </OptionCard>
              );
            })}
          </ul>
        )}
      </div>
    );
  }

  return (
    <section aria-labelledby="tickets-title" className={`${card} text-left`}>
      <h2 id="tickets-title" className={sectionTitle}>
        🎟️ Tickets there and back
      </h2>
      <p className="mt-1 text-sm text-slate-600">Choose one option each way.</p>
      {directionList("outbound", plan.tickets.outbound, outboundId, plan.start.name, plan.destination.name)}
      {directionList("return", plan.tickets.return, returnId, plan.destination.name, plan.start.name)}
    </section>
  );
}
