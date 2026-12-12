import { z } from "zod";
import raw from "@/data/india-travel-times.json";

/**
 * A typical local travel time. `from` and `to` are a city id (meaning the
 * city centre) or a tour id (meaning that tour's site).
 */
export const LocalMode = z.enum(["private-car", "auto-rickshaw", "taxi", "walk"]);
export type LocalMode = z.infer<typeof LocalMode>;

export const TravelTime = z.object({
  from: z.string(),
  to: z.string(),
  mode: LocalMode,
  minutes: z.number().int().positive(),
});
export type TravelTime = z.infer<typeof TravelTime>;

export const TRAVEL_TIMES = z.array(TravelTime).parse(raw);

/** The travel time between two places, in either direction, if known. */
export function travelTime(a: string, b: string): TravelTime | undefined {
  return TRAVEL_TIMES.find(
    (row) => (row.from === a && row.to === b) || (row.from === b && row.to === a),
  );
}
