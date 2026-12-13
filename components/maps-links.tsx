import type { ReactNode } from "react";
import { mapsDirectionsUrl, mapsSearchUrl, siteLocation, stayLocation } from "@/lib/maps-links";
import type { TripPlan } from "@/lib/trip-plan";
import { card, linkButton, muted, sectionTitle } from "@/components/ui";

const smallLink =
  "text-sm font-medium text-amber-800 underline underline-offset-2 hover:text-amber-900 focus-visible:outline-2 focus-visible:outline-amber-700";

/** Opens in a new tab (or the Google Maps app on a phone), so the planner stays open. */
function MapsLink({ href, className, children }: { href: string; className: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
      <span className="sr-only"> (opens Google Maps in a new tab)</span>
    </a>
  );
}

/**
 * "Hospitals and places on Google Maps": free links to Google Maps for the
 * hospitals near the stay and for each tour. The app shows no place details
 * itself; Google Maps does, when the link is opened.
 */
export function MapsLinks({ plan, stayId }: { plan: TripPlan; stayId: string | null }) {
  const stay = plan.stays.find((s) => s.id === stayId);
  const from = stayLocation(plan, stay);
  const emergency = plan.emergencyNumber;

  return (
    <section aria-labelledby="maps-title" className={`${card} text-left`}>
      <h2 id="maps-title" className={sectionTitle}>
        🏥 Hospitals and places on Google Maps
      </h2>

      <p className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-900">
        <strong>Emergency:</strong> call{" "}
        <a href={`tel:${emergency.number}`} className="font-semibold underline underline-offset-2">
          {emergency.number}
        </a>{" "}
        ({emergency.label}).
      </p>

      <div className="mt-4">
        <MapsLink href={mapsSearchUrl(`hospitals near ${from}`)} className={linkButton}>
          Hospitals near {stay ? stay.name : `the centre of ${plan.destination.name}`}
        </MapsLink>
        <p className={`${muted} mt-2`}>
          Google Maps shows each hospital&apos;s phone number and opening hours. Call ahead to check they can help.
          {!stay && " Choose a stay to see hospitals near it."}
        </p>
      </div>

      <h3 className="mt-5 font-semibold text-slate-900">Places to visit</h3>
      {plan.tours.length === 0 ? (
        <p className={`${muted} mt-1`}>
          We don&apos;t have tours for {plan.destination.name} yet.{" "}
          <MapsLink href={mapsSearchUrl(`places to visit in ${plan.destination.name}, ${plan.destination.state}`)} className={smallLink}>
            See places to visit on Google Maps
          </MapsLink>
        </p>
      ) : (
        <ul className="mt-2 space-y-2">
          {plan.tours.map((tour) => (
            <li key={tour.id} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 text-sm text-slate-800">
              <span className="font-medium">{tour.site}</span>
              <MapsLink href={mapsSearchUrl(siteLocation(plan, tour.site))} className={smallLink}>
                Open in Google Maps
              </MapsLink>
              <MapsLink href={mapsDirectionsUrl(from, siteLocation(plan, tour.site))} className={smallLink}>
                Directions from {stay ? "our stay" : "the centre"}
              </MapsLink>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
