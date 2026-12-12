import { z } from "zod";
import raw from "@/data/vegetarian-stays.json";
import { HttpsUrl, LastChecked, Tag } from "./common";

export const Stay = z.object({
  id: z.string(),
  destination: z.string(),
  name: z.string(),
  area: z.string(),
  kmFromCentre: z.number().nonnegative(),
  tag: Tag,
  pricePerRoomNight: z.number().int().positive(),
  pureVeg: z.literal(true),
  lift: z.boolean().optional(),
  groundFloorRooms: z.boolean().optional(),
  familyRooms: z.boolean().optional(),
  wheelchairAccess: z.boolean().optional(),
  bookingUrl: HttpsUrl,
  lastChecked: LastChecked,
});
export type Stay = z.infer<typeof Stay>;

export const STAYS = z.array(Stay).parse(raw);

/**
 * The stays at a destination, cheapest first. When someone has limited
 * mobility, stays with a lift or ground-floor rooms come first.
 */
export function staysAt(destinationId: string, limitedMobility: boolean) {
  const easyAccess = (stay: Stay) => (stay.lift || stay.groundFloorRooms ? 0 : 1);
  return STAYS.filter((stay) => stay.destination === destinationId).sort(
    (a, b) =>
      (limitedMobility ? easyAccess(a) - easyAccess(b) : 0) ||
      a.pricePerRoomNight - b.pricePerRoomNight,
  );
}
