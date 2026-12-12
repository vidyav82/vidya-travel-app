import { z } from "zod";
import raw from "@/data/guided-tours.json";
import { HttpsUrl, LastChecked, SeasonType, Tag } from "./common";

export const Tour = z
  .object({
    id: z.string(),
    destination: z.string(),
    site: z.string(),
    description: z.string().max(140),
    hours: z.number().positive(),
    languages: z.array(z.string()).min(1),
    tag: Tag,
    style: z.enum(["group", "small-group", "private"]),
    pricePerPerson: z.number().int().nonnegative().optional(),
    pricePerGroup: z.number().int().nonnegative().optional(),
    childPrice: z.number().int().nonnegative().optional(),
    seniorPrice: z.number().int().nonnegative().optional(),
    walking: z.enum(["little", "some", "a lot"]),
    steps: z.boolean(),
    shadeAndSeating: z.boolean(),
    closedMonths: z.array(z.number().int().min(1).max(12)),
    seasonNotes: z.partialRecord(SeasonType, z.string()).optional(),
    detailsUrl: HttpsUrl,
    lastChecked: LastChecked,
  })
  .refine(
    (tour) => tour.pricePerPerson !== undefined || tour.pricePerGroup !== undefined,
    "Give a price per person or per group",
  );
export type Tour = z.infer<typeof Tour>;

export const TOURS = z.array(Tour).parse(raw);

/** Tours at a destination that are open in every month of the trip. */
export function toursAt(destinationId: string, months: number[]) {
  return TOURS.filter(
    (tour) =>
      tour.destination === destinationId &&
      !tour.closedMonths.some((month) => months.includes(month)),
  );
}
