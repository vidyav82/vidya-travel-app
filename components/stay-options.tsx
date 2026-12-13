import { formatRupees, overBudgetBy } from "@/lib/budget";
import { stayTotal } from "@/lib/pricing";
import type { TripPlan } from "@/lib/trip-plan";
import { OptionCard } from "@/components/option-card";
import { card, input, linkButton, notice, sectionTitle } from "@/components/ui";

type Props = {
  plan: TripPlan;
  stayId: string | null;
  rooms: number;
  used: number;
  roomsMessage: string | null;
  onChoose: (id: string | null) => void;
  onRooms: (rooms: number) => void;
};

const FEATURES = [
  ["lift", "Lift"],
  ["groundFloorRooms", "Ground-floor rooms"],
  ["familyRooms", "Family rooms"],
  ["wheelchairAccess", "Wheelchair access"],
] as const;

/** Pure-vegetarian stays at the destination, priced for the whole stay. */
export function StayOptions({ plan, stayId, rooms, used, roomsMessage, onChoose, onRooms }: Props) {
  const chosen = plan.stays.find((s) => s.id === stayId);
  const usedByOthers = used - (chosen ? stayTotal(chosen.pricePerRoomNight, rooms, plan.nights) : 0);

  return (
    <section aria-labelledby="stays-title" className={`${card} text-left`}>
      <h2 id="stays-title" className={sectionTitle}>
        🏨 Vegetarian stays in {plan.destination.name}
      </h2>

      {plan.nights === 0 ? (
        <p className={`${notice} mt-3`}>This is a day trip, so there&apos;s no stay to book.</p>
      ) : plan.stays.length === 0 ? (
        <p className={`${notice} mt-3`}>
          We don&apos;t have vegetarian stays for {plan.destination.name} yet. Try a booking agent.
        </p>
      ) : (
        <>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <label htmlFor="rooms" className="text-sm text-slate-700">
              Rooms (suggested: {plan.suggestedRooms})
            </label>
            <input
              id="rooms"
              type="number"
              inputMode="numeric"
              min={1}
              max={20}
              value={rooms}
              onChange={(e) => onRooms(Math.max(1, Math.min(20, Math.round(Number(e.target.value) || 1))))}
              className={`${input} w-24`}
            />
          </div>
          {roomsMessage && <p className="mt-2 text-sm font-medium text-amber-800">{roomsMessage}</p>}

          <ul className="mt-3 space-y-3">
            {plan.stays.map((stay) => {
              const total = stayTotal(stay.pricePerRoomNight, rooms, plan.nights);
              const features = FEATURES.filter(([key]) => stay[key]).map(([, text]) => text);
              return (
                <OptionCard
                  key={stay.id}
                  title={`${stay.name}, ${stay.area} (${stay.kmFromCentre} km from centre)`}
                  tag={stay.tag}
                  total={total}
                  totalNote={`(${formatRupees(stay.pricePerRoomNight)} per room per night × ${rooms} room${rooms === 1 ? "" : "s"} × ${plan.nights} night${plan.nights === 1 ? "" : "s"})`}
                  lastChecked={stay.lastChecked}
                  chosen={stay.id === stayId}
                  overBy={overBudgetBy(total, usedByOthers, plan.budget.forBookings)}
                  onToggle={() => onChoose(stay.id === stayId ? null : stay.id)}
                >
                  <p>🥗 Pure vegetarian{features.length > 0 && ` · ${features.join(" · ")}`}</p>
                  <a href={stay.bookingUrl} target="_blank" rel="noopener noreferrer" className={linkButton}>
                    Book ↗
                  </a>
                </OptionCard>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}
