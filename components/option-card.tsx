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
        chosen ? "border-amber-300 bg-amber-300/10" : "border-white/15 bg-slate-950/30"
      } ${blocked ? "opacity-55" : ""}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-white">{title}</span>
            <span className={`rounded-md px-2 py-0.5 text-xs font-semibold ${tagStyles[tag]}`}>{tagLabels[tag]}</span>
          </p>
          <p className="mt-1 text-sm text-white/85">
            about {formatRupees(total)} {totalNote}
            <span className="text-white/50"> · checked {formatChecked(lastChecked)}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={onToggle}
          disabled={blocked}
          aria-pressed={chosen}
          className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-amber-200 disabled:cursor-not-allowed ${
            chosen ? "bg-amber-300 text-slate-950 hover:bg-amber-200" : "border border-white/30 text-white hover:bg-white/10"
          }`}
        >
          {chosen ? "✓ Chosen" : "Choose"}
        </button>
      </div>
      {blocked && (
        <p className="mt-2 text-sm font-medium text-amber-200">
          {overBy > 0 ? `${formatRupees(overBy)} over your budget` : blockedReason}
        </p>
      )}
      {children && <div className="mt-3 space-y-2 text-sm text-white/75">{children}</div>}
    </li>
  );
}
