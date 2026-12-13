import type { Stay } from "@/lib/data/stays";
import type { TripPlan } from "@/lib/trip-plan";

/**
 * Free Google Maps links (Google's documented "Maps URLs"). They need no key
 * and cost nothing: the app only builds the link, and Google Maps shows the
 * real places, phone numbers, opening hours and routes when it's opened.
 * Safe to use in the browser.
 */

/** A Google Maps search, for example "hospitals near Mysuru, Karnataka". */
export function mapsSearchUrl(query: string) {
  return `https://www.google.com/maps/search/?${new URLSearchParams({ api: "1", query })}`;
}

/** Google Maps directions between two places, by name. */
export function mapsDirectionsUrl(from: string, to: string) {
  return `https://www.google.com/maps/dir/?${new URLSearchParams({ api: "1", origin: from, destination: to })}`;
}

/** Where the family is staying: the chosen stay, or the destination itself. */
export function stayLocation(plan: TripPlan, stay: Stay | undefined) {
  const place = `${plan.destination.name}, ${plan.destination.state}`;
  return stay ? `${stay.name}, ${stay.area}, ${place}` : place;
}

/** A tour's site, with its city so Google Maps finds the right one. */
export function siteLocation(plan: TripPlan, site: string) {
  return `${site}, ${plan.destination.name}, ${plan.destination.state}`;
}
