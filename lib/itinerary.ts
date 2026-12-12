import { z } from "zod";
import { TravelMode } from "@/lib/data/common";
import { LocalMode } from "@/lib/data/travel-times";

/**
 * The day-by-day plan. The model fills in `ItineraryFromModel`; the server
 * then fills in every travel time from the data files, so a number from the
 * model never reaches the page.
 */

export const ItineraryChoices = z.object({
  outboundId: z.string().nullable(),
  returnId: z.string().nullable(),
  stayId: z.string().nullable(),
  rooms: z.int().min(1).max(20),
  tourIds: z.array(z.string()).max(20),
});
export type ItineraryChoices = z.infer<typeof ItineraryChoices>;

const LegFromModel = z.object({
  from: z.string().describe("Where this leg starts"),
  to: z.string().describe("Where this leg ends"),
  mode: z.union([TravelMode, LocalMode]),
  knownLegId: z
    .string()
    .nullable()
    .describe("The id of the matching known leg, or null if none matches"),
});

export const ItineraryFromModel = z.object({
  days: z
    .array(
      z.object({
        date: z.iso.date(),
        morning: z.string(),
        afternoon: z.string(),
        evening: z.string(),
        rest: z.string().describe("When and where the family rests, for at least an hour"),
        indoorFallback: z
          .string()
          .describe("An indoor plan if it rains; empty string if not needed"),
        tourIds: z.array(z.string()).describe("Ids of the chosen tours on this day"),
        legs: z.array(LegFromModel),
      }),
    )
    .min(1)
    .max(4),
});
export type ItineraryFromModel = z.infer<typeof ItineraryFromModel>;

export type Leg = Omit<z.infer<typeof LegFromModel>, "knownLegId"> & {
  /** Minutes from the data files, or null when the route isn't in them. */
  minutes: number | null;
};
export type ItineraryDay = Omit<ItineraryFromModel["days"][number], "legs"> & { legs: Leg[] };
export type Itinerary = { days: ItineraryDay[] };

/** A leg the data files know about, offered to the model by id. */
export type KnownLeg = {
  id: string;
  from: string;
  to: string;
  mode: z.infer<typeof LegFromModel>["mode"];
  minutes: number;
};

export type DayRules = {
  dates: string[];
  rainyDates: Set<string>;
  tourIds: string[];
  /** Travel limit per date, in minutes. */
  travelLimit: Map<string, number>;
};

/**
 * Fills in travel times from the known legs, then checks the family rules.
 * Returns the finished itinerary and a list of problems (empty if none).
 */
export function finishItinerary(
  fromModel: ItineraryFromModel,
  knownLegs: KnownLeg[],
  rules: DayRules,
): { itinerary: Itinerary; problems: string[] } {
  const problems: string[] = [];
  const byId = new Map(knownLegs.map((leg) => [leg.id, leg]));

  const days: ItineraryDay[] = fromModel.days.map((day) => ({
    ...day,
    legs: day.legs.map(({ knownLegId, ...leg }) => {
      const known = knownLegId ? byId.get(knownLegId) : undefined;
      return known
        ? { from: known.from, to: known.to, mode: known.mode, minutes: known.minutes }
        : { ...leg, minutes: null };
    }),
  }));

  const dates = days.map((day) => day.date);
  if (dates.join() !== rules.dates.join()) {
    problems.push(`Plan exactly these dates, in order: ${rules.dates.join(", ")}.`);
  }

  const tourCounts = new Map<string, number>();
  for (const id of days.flatMap((day) => day.tourIds)) {
    tourCounts.set(id, (tourCounts.get(id) ?? 0) + 1);
  }
  for (const id of rules.tourIds) {
    if (tourCounts.get(id) !== 1) problems.push(`Put tour ${id} on exactly one day.`);
  }
  for (const id of tourCounts.keys()) {
    if (!rules.tourIds.includes(id)) problems.push(`Tour ${id} wasn't chosen; remove it.`);
  }

  for (const day of days) {
    const minutes = day.legs.reduce((sum, leg) => sum + (leg.minutes ?? 0), 0);
    const limit = rules.travelLimit.get(day.date);
    if (limit !== undefined && minutes > limit) {
      problems.push(`${day.date} has ${minutes} minutes of travel; keep it under ${limit}.`);
    }
    if (!day.rest.trim()) problems.push(`${day.date} needs a rest break.`);
    if (rules.rainyDates.has(day.date) && !day.indoorFallback.trim()) {
      problems.push(`${day.date} is in a rainy season; add an indoor fallback.`);
    }
  }

  return { itinerary: { days }, problems };
}
