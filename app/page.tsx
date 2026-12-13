import { IndiaBackdrop } from "@/components/india-backdrop";
import { SafetyTipButton } from "@/components/safety-tip-button";
import { Rangoli } from "@/components/rangoli";
import { TripPlanner } from "@/components/trip-planner";
import { CITIES } from "@/lib/data/cities";
import { BACKGROUND_PHOTOS } from "@/lib/photo-credits";

type ChangelogEntry = {
  milestone: string;
  title: string;
  changes: string[];
};

// Newest first. Add an entry here each time you finish a milestone.
const changelog: ChangelogEntry[] = [
  {
    milestone: "M9",
    title: "Currency converter in the chat",
    changes: ["Ask the chat to convert money, using today's Frankfurter (European Central Bank) rate with its date"],
  },
  {
    milestone: "M8",
    title: "Hospitals and places on Google Maps",
    changes: ["Free Google Maps links to hospitals near your stay and to each place you visit, with the emergency number 112"],
  },
  {
    milestone: "M7",
    title: "Light theme with places in India",
    changes: ["A bright, always-light page with photos of the Taj Mahal, Mysore Palace, India Gate and the Kerala backwaters"],
  },
  {
    milestone: "M6",
    title: "Ask about my trip",
    changes: ["A chat beside the day-by-day plan that answers questions from your trip, word by word as it writes"],
  },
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
    <main className="bg-india-day relative flex flex-1 items-center justify-center overflow-clip px-6 py-24 text-slate-900">
      <IndiaBackdrop />

      {/* Decorative rangoli art, behind everything but the photos */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <Rangoli className="absolute bottom-0 left-1/2 w-[150vmin] max-w-none -translate-x-1/2 translate-y-1/2 opacity-20 sm:w-[100vmin]" />
        <Rangoli className="absolute -left-20 -top-20 w-52 opacity-15 sm:-left-28 sm:-top-28 sm:w-80" />
        <Rangoli className="absolute -right-20 -top-20 w-52 opacity-15 sm:-right-28 sm:-top-28 sm:w-80" />
      </div>

      {/* Wide enough on large screens for the itinerary and chat side by side; everything else keeps the reading width. */}
      <div className="relative w-full max-w-6xl text-center">
        <div className="mx-auto max-w-3xl">
          <p className="text-sm font-medium uppercase tracking-widest text-amber-800">
            AI Developers Workshop
          </p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
            India Trip Planner
          </h1>
          <p className="mt-4 text-lg text-slate-700">
            Gentle trips across India, for families with children and seniors.
          </p>
        </div>

        <div className="mt-10">
          <TripPlanner cities={cityOptions} />
        </div>

        <div className="mx-auto max-w-3xl">
          <SafetyTipButton />

          <section aria-labelledby="changelog" className="mt-16 text-left">
            <h2
              id="changelog"
              className="text-sm font-medium uppercase tracking-widest text-slate-600"
            >
              Changelog
            </h2>
            <ol className="mt-4 space-y-4">
              {changelog.map((entry) => (
                <li
                  key={entry.milestone}
                  className="rounded-xl border border-slate-200 bg-white/85 p-5 backdrop-blur-sm"
                >
                  <p className="flex items-baseline gap-3">
                    <span className="rounded-md bg-amber-100 px-2 py-0.5 font-mono text-xs font-semibold text-amber-800">
                      {entry.milestone}
                    </span>
                    <span className="font-medium">{entry.title}</span>
                  </p>
                  <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-700">
                    {entry.changes.map((change) => (
                      <li key={change}>{change}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </section>

          <footer className="mt-12 text-left text-xs text-slate-600">
            <h2 className="font-medium">Photo credits</h2>
            <ul className="mt-1 space-y-0.5">
              {BACKGROUND_PHOTOS.map((photo) => (
                <li key={photo.place}>
                  <a href={photo.sourceUrl} className="underline underline-offset-2 hover:text-slate-900">
                    {photo.place}
                  </a>{" "}
                  by {photo.photographer}, from Wikimedia Commons,{" "}
                  <a href={photo.licenceUrl} className="underline underline-offset-2 hover:text-slate-900">
                    {photo.licence}
                  </a>
                  . Resized.
                </li>
              ))}
            </ul>
          </footer>
        </div>
      </div>
    </main>
  );
}
