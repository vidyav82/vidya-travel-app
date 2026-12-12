import { SafetyTipButton } from "@/components/safety-tip-button";
import { Rangoli } from "@/components/rangoli";
import { TripPlanner } from "@/components/trip-planner";
import { CITIES } from "@/lib/data/cities";

type ChangelogEntry = {
  milestone: string;
  title: string;
  changes: string[];
};

// Newest first. Add an entry here each time you finish a milestone.
const changelog: ChangelogEntry[] = [
  {
    milestone: "M5",
    title: "Family itinerary",
    changes: ["Day-by-day plan from the chosen tickets, stay and tours, at a family pace for the season"],
  },
  {
    milestone: "M4",
    title: "Vegetarian stays and guided tours",
    changes: [
      "Pure-veg stays priced for the whole stay, with booking links",
      "Guided tours of nearby historic places, open on the travel dates",
    ],
  },
  {
    milestone: "M3",
    title: "Tickets and booking agents",
    changes: ["Ticket options each way within budget, official booking links and agent contacts"],
  },
  {
    milestone: "M2",
    title: "Season and packing list",
    changes: ["Indian season for the travel dates, clothes to pack and an emergency kit"],
  },
  {
    milestone: "M1",
    title: "Family trip form and budget",
    changes: ["Start and destination in India, dates, travellers and a total budget with a tracker"],
  },
  {
    milestone: "M0",
    title: "Placeholder app live",
    changes: [
      "Next.js, TypeScript and Tailwind starter, deployed on Vercel",
      "Gemini API key kept on the server, checked by /api/health",
      "Model ID set in one place: lib/model.ts",
      "Shared project rules for AI coding assistants",
      "Night-sky landing page with rangoli-inspired art",
      "\"Give me a safety tip\" button to check the Gemini connection",
    ],
  },
];

// City names and states for the form's suggestions, read on the server.
const cityOptions = CITIES.map(({ name, state }) => ({ name, state }));

export default function Home() {
  return (
    <main className="bg-palace-night relative flex flex-1 items-center justify-center overflow-clip px-6 py-24 text-white">
      {/* Decorative rangoli art, behind everything */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <Rangoli className="absolute bottom-0 left-1/2 w-[150vmin] max-w-none -translate-x-1/2 translate-y-1/2 opacity-20 sm:w-[100vmin]" />
        <Rangoli className="absolute -left-20 -top-20 w-52 opacity-15 sm:-left-28 sm:-top-28 sm:w-80" />
        <Rangoli className="absolute -right-20 -top-20 w-52 opacity-15 sm:-right-28 sm:-top-28 sm:w-80" />
      </div>

      <div className="relative w-full max-w-3xl text-center">
        <p className="text-sm font-medium uppercase tracking-widest text-amber-300">
          AI Developers Workshop
        </p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
          India Trip Planner
        </h1>
        <p className="mt-4 text-lg text-white/75">
          Gentle trips of up to 4 days across India, for families with children and seniors.
        </p>

        <div className="mt-10">
          <TripPlanner cities={cityOptions} />
        </div>

        <SafetyTipButton />

        <section aria-labelledby="changelog" className="mt-16 text-left">
          <h2
            id="changelog"
            className="text-sm font-medium uppercase tracking-widest text-white/60"
          >
            Changelog
          </h2>
          <ol className="mt-4 space-y-4">
            {changelog.map((entry) => (
              <li
                key={entry.milestone}
                className="rounded-xl border border-white/15 bg-slate-950/40 p-5 backdrop-blur-sm"
              >
                <p className="flex items-baseline gap-3">
                  <span className="rounded-md bg-amber-300/15 px-2 py-0.5 font-mono text-xs font-semibold text-amber-200">
                    {entry.milestone}
                  </span>
                  <span className="font-medium">{entry.title}</span>
                </p>
                <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-white/80">
                  {entry.changes.map((change) => (
                    <li key={change}>{change}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </main>
  );
}
