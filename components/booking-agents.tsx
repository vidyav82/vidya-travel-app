"use client";

import { useState } from "react";
import { formatChecked } from "@/lib/dates";
import type { BookingAgent } from "@/lib/data/agents";
import type { TripPlan } from "@/lib/trip-plan";
import { card, notice, secondaryButton, sectionTitle } from "@/components/ui";

type Props = { plan: TripPlan; tripDetails: string };

/** Booking agents in the start and destination cities, plus "Copy trip details". */
export function BookingAgents({ plan, tripDetails }: Props) {
  const [copied, setCopied] = useState<"idle" | "done" | "failed">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(tripDetails);
      setCopied("done");
    } catch {
      setCopied("failed");
    }
  }

  const groups: [string, BookingAgent[]][] = [
    [plan.start.name, plan.agents.start],
    [plan.destination.name, plan.agents.destination],
  ];

  return (
    <section aria-labelledby="agents-title" className={`${card} text-left`}>
      <h2 id="agents-title" className={sectionTitle}>
        ☎️ Booking agents
      </h2>
      <p className="mt-1 text-sm text-slate-600">
        Prefer to book by phone? Copy your trip details and send them to an agent.
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button type="button" onClick={copy} className={secondaryButton}>
          📋 Copy trip details
        </button>
        <span aria-live="polite" className="text-sm text-slate-600">
          {copied === "done" && "Copied. Paste it into a message to the agent."}
          {copied === "failed" && "Couldn't copy. Select the text below instead."}
        </span>
      </div>
      {copied === "failed" && (
        <pre className="mt-2 whitespace-pre-wrap rounded-lg bg-white p-3 text-xs text-slate-700">{tripDetails}</pre>
      )}

      {groups.map(([city, agents]) => (
        <div key={city} className="mt-4">
          <h3 className="font-semibold text-slate-900">In {city}</h3>
          {agents.length === 0 ? (
            <p className={`${notice} mt-2`}>We don&apos;t have booking agents in {city} yet.</p>
          ) : (
            <ul className="mt-2 space-y-3">
              {agents.map((agent) => (
                <li key={agent.id} className="rounded-xl border border-slate-200 bg-white/70 p-4 text-sm text-slate-700">
                  <p className="font-semibold text-slate-900">{agent.name}</p>
                  <p className="mt-1">
                    📞 <a href={`tel:${agent.phone.replace(/\s/g, "")}`} className="text-amber-800 underline">{agent.phone}</a>
                    {agent.email && (
                      <>
                        {" · ✉️ "}
                        <a href={`mailto:${agent.email}`} className="text-amber-800 underline">{agent.email}</a>
                      </>
                    )}
                  </p>
                  <p className="mt-1">
                    Books: {agent.books.join(", ")} · Languages: {agent.languages.join(", ")}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">Details checked {formatChecked(agent.lastChecked)}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </section>
  );
}
