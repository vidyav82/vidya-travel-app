import type { ReactNode } from "react";
import { formatRupees } from "@/lib/budget";
import { formatChecked } from "@/lib/dates";
import { tagLabels, tagStyles } from "@/components/ui";

type Props = {
  title: string;
  tag: "budget" | "standard" | "comfort";
  total: number;
  totalNote: string;
  lastChecked: string;
  chosen: boolean;
  /** Rupees over budget if chosen; 0 if it fits. */
  overBy: number;
  /** Why it can't be chosen, other than budget (e.g. "Tour limit reached"). */
  blockedReason?: string;
  onToggle: () => void;
  children?: ReactNode;
};

/**
 * One option the family can choose: a ticket, stay or tour. Options that
 * would take the family over budget are greyed out and can't be chosen.
 */
export function OptionCard({
  title,
  tag,
  total,
  totalNote,
  lastChecked,
  chosen,
  overBy,
  blockedReason,
  onToggle,
  children,
}: Props) {
  const blocked = !chosen && (overBy > 0 || Boolean(blockedReason));
  return (
    <li
      className={`rounded-xl border p-4 transition ${
        chosen ? "border-amber-600 bg-amber-50" : "border-slate-200 bg-white/70"
      } ${blocked ? "opacity-55" : ""}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-slate-900">{title}</span>
            <span className={`rounded-md px-2 py-0.5 text-xs font-semibold ${tagStyles[tag]}`}>{tagLabels[tag]}</span>
          </p>
          <p className="mt-1 text-sm text-slate-800">
            about {formatRupees(total)} {totalNote}
            <span className="text-slate-500"> · checked {formatChecked(lastChecked)}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={onToggle}
          disabled={blocked}
          aria-pressed={chosen}
          className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-amber-700 disabled:cursor-not-allowed ${
            chosen ? "bg-amber-700 text-white hover:bg-amber-800" : "border border-slate-300 text-slate-900 hover:bg-amber-50"
          }`}
        >
          {chosen ? "✓ Chosen" : "Choose"}
        </button>
      </div>
      {blocked && (
        <p className="mt-2 text-sm font-medium text-amber-800">
          {overBy > 0 ? `${formatRupees(overBy)} over your budget` : blockedReason}
        </p>
      )}
      {children && <div className="mt-3 space-y-2 text-sm text-slate-700">{children}</div>}
    </li>
  );
}
