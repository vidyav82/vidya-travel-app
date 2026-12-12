import { z } from "zod";
import { tripDays } from "@/lib/dates";

export const MAX_TRIP_DAYS = 4;

/**
 * What the family types into the trip form. Shared by the form (for instant
 * messages) and by the API routes (which check it again, and also check that
 * both cities are in India).
 */
export const TripRequest = z
  .object({
    startCity: z.string().trim().min(2, "Type your start city"),
    destination: z.string().trim().min(2, "Type your destination"),
    startDate: z.iso.date("Pick a start date"),
    endDate: z.iso.date("Pick an end date"),
    adults: z.int("Enter a whole number").min(0).max(10, "At most 10 adults"),
    children: z
      .array(z.int().min(0).max(17, "Children are 17 or younger"))
      .max(10, "At most 10 children"),
    seniors: z.int("Enter a whole number").min(0).max(10, "At most 10 seniors"),
    limitedMobility: z.boolean(),
    totalBudget: z
      .number("Enter your total budget in rupees")
      .int("Enter a whole number of rupees")
      .positive("Enter your total budget in rupees")
      .max(10_000_000, "Enter a budget below ₹1 crore"),
  })
  .superRefine((trip, ctx) => {
    if (trip.adults + trip.children.length + trip.seniors === 0) {
      ctx.addIssue({ code: "custom", path: ["adults"], message: "Add at least one traveller" });
    }
    if (trip.startCity.trim().toLowerCase() === trip.destination.trim().toLowerCase()) {
      ctx.addIssue({
        code: "custom",
        path: ["destination"],
        message: "Pick a destination different from your start city",
      });
    }
    const days = tripDays(trip.startDate, trip.endDate);
    if (days < 1) {
      ctx.addIssue({ code: "custom", path: ["endDate"], message: "The end date must be on or after the start date" });
    } else if (days > MAX_TRIP_DAYS) {
      ctx.addIssue({ code: "custom", path: ["endDate"], message: `Trips can be at most ${MAX_TRIP_DAYS} days` });
    }
  });
export type TripRequest = z.infer<typeof TripRequest>;

export type FieldErrors = Partial<Record<keyof TripRequest, string>>;

/**
 * Checks a trip request, including that it starts today or later (in India).
 * Returns the trip, or one friendly message per field.
 */
export function checkTripRequest(
  input: unknown,
  today: string,
): { ok: true; trip: TripRequest } | { ok: false; errors: FieldErrors } {
  const result = TripRequest.safeParse(input);
  const errors: FieldErrors = {};
  if (!result.success) {
    for (const issue of result.error.issues) {
      const field = issue.path[0] as keyof TripRequest | undefined;
      if (field && !errors[field]) errors[field] = issue.message;
    }
    return { ok: false, errors };
  }
  if (result.data.startDate < today) {
    return { ok: false, errors: { startDate: "Pick today or a later date" } };
  }
  return { ok: true, trip: result.data };
}
