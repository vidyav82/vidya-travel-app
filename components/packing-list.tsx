"use client";

import { useState } from "react";
import { monthName } from "@/lib/dates";
import type { PackingItem } from "@/lib/data/packing";
import type { TripPlan } from "@/lib/trip-plan";
import { card, muted, notice, sectionTitle } from "@/components/ui";

const SEASON_NAMES = {
  summer: "Summer",
  monsoon: "Monsoon",
  "post-monsoon": "Post-monsoon",
  winter: "Winter",
} as const;

const KIT_GROUPS = [
  ["medicines", "Medicines"],
  ["firstAid", "First aid"],
  ["documents", "Documents"],
  ["contacts", "Contacts"],
] as const;

/** The season for the travel dates, a clothes list and an emergency kit. */
export function PackingList({ plan }: { plan: TripPlan }) {
  const [packed, setPacked] = useState<Set<string>>(new Set());

  function toggle(key: string) {
    setPacked((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  function checklist(group: string, items: PackingItem[]) {
    return (
      <ul className="mt-2 space-y-1.5">
        {items.map((entry) => {
          const key = `${group}:${entry.item}`;
          return (
            <li key={key}>
              <label className="flex items-start gap-3 text-sm text-slate-800">
                <input
                  type="checkbox"
                  className="mt-0.5 size-4 shrink-0 accent-amber-700"
                  checked={packed.has(key)}
                  onChange={() => toggle(key)}
                />
                <span className={packed.has(key) ? "text-slate-500 line-through" : undefined}>
                  {entry.item}
                  {entry.for !== "everyone" && <span className="ml-1 text-xs text-amber-800">({entry.for})</span>}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <section aria-labelledby="packing-title" className={`${card} text-left`}>
      <h2 id="packing-title" className={sectionTitle}>
        🌦️ Season and packing list
      </h2>

      {plan.seasons.length > 0 ? (
        <ul className="mt-3 space-y-1">
          {plan.seasons.map((season) => (
            <li key={season.month} className="text-sm text-slate-800">
              <span className="font-semibold text-amber-800">
                {SEASON_NAMES[season.season]} in {plan.destination.name}
              </span>{" "}
              ({monthName(season.month)}): {season.description}
            </li>
          ))}
        </ul>
      ) : (
        <p className={`${notice} mt-3`}>Season not known for these dates. Here is the general list.</p>
      )}

      <h3 className="mt-5 font-semibold text-slate-900">Clothes and everyday items</h3>
      {checklist("clothes", plan.packing.clothes)}

      <h3 className="mt-5 font-semibold text-slate-900">Emergency kit</h3>
      <p className={`${muted} mt-1`}>This is a checklist, not medical advice. Ask your doctor about medicines.</p>
      <div className="mt-2 grid gap-4 sm:grid-cols-2">
        {KIT_GROUPS.map(([key, title]) => (
          <div key={key}>
            <h4 className="text-sm font-semibold text-amber-800">{title}</h4>
            {checklist(key, plan.packing.kit[key])}
          </div>
        ))}
      </div>
    </section>
  );
}
