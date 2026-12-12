import { formatRupees } from "@/lib/budget";
import type { TripPlan } from "@/lib/trip-plan";

type Props = { budget: TripPlan["budget"]; used: number };

/** Always-visible budget tracker: what's been chosen and what's left. */
export function BudgetTracker({ budget, used }: Props) {
  const left = budget.forBookings - used;
  const percent = budget.forBookings > 0 ? Math.min(100, (used / budget.forBookings) * 100) : 100;
  return (
    <section
      aria-label="Budget"
      aria-live="polite"
      className="sticky top-2 z-10 rounded-xl border border-amber-300/30 bg-slate-950/85 p-4 text-left shadow-lg backdrop-blur"
    >
      <p className="text-sm text-white/70">
        Budget {formatRupees(budget.total)} · {formatRupees(budget.keptAside)} kept aside for {budget.keptAsideLabel}
      </p>
      <p className="mt-1 text-base font-semibold text-white">
        {formatRupees(used)} of {formatRupees(budget.forBookings)} used for bookings ·{" "}
        <span className={left > 0 ? "text-emerald-300" : "text-amber-200"}>{formatRupees(left)} left</span>
      </p>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
        <div className="h-full rounded-full bg-amber-300 transition-all" style={{ width: `${percent}%` }} />
      </div>
      <p className="mt-2 text-xs text-white/50">
        Prices are approximate, from our checked data. Real prices when you book may differ.
      </p>
    </section>
  );
}
