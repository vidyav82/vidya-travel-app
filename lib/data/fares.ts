import { z } from "zod";
import raw from "@/data/transport-fares.json";
import { LastChecked, Tag, TravelMode } from "./common";

/**
 * One way of getting from one city to another. Each direction is its own
 * row. Fares are approximate rupees per person; for a private car,
 * `adultFare` is the price for the whole vehicle.
 */
export const Fare = z.object({
  id: z.string(),
  from: z.string(),
  to: z.string(),
  mode: TravelMode,
  travelClass: z.string(),
  tag: Tag,
  hours: z.number().positive(),
  adultFare: z.number().int().positive(),
  childFare: z.number().int().nonnegative().optional(),
  seniorFare: z.number().int().nonnegative().optional(),
  lastChecked: LastChecked,
});
export type Fare = z.infer<typeof Fare>;

export const FARES = z.array(Fare).parse(raw);

export function faresFor(fromId: string, toId: string) {
  return FARES.filter((fare) => fare.from === fromId && fare.to === toId);
}
