import { z } from "zod";
import raw from "@/data/india-seasons.json";
import { SeasonType, Temperature } from "./common";
import { monthsBetween } from "@/lib/dates";

export const SeasonEntry = z.object({
  region: z.string(),
  month: z.number().int().min(1).max(12),
  season: SeasonType,
  temperature: Temperature,
  rain: z.boolean(),
  description: z.string(),
});
export type SeasonEntry = z.infer<typeof SeasonEntry>;

export const SEASONS = z.array(SeasonEntry).parse(raw);

/**
 * The season entries for a region across the travel dates: one per distinct
 * month. Returns an empty list when the region has no data, so callers can
 * say "season not known" instead of guessing.
 */
export function seasonsFor(region: string, startDate: string, endDate: string): SeasonEntry[] {
  const found = monthsBetween(startDate, endDate).map((month) =>
    SEASONS.find((entry) => entry.region === region && entry.month === month),
  );
  return found.every(Boolean) ? (found as SeasonEntry[]) : [];
}
