import { z } from "zod";
import raw from "@/data/booking-sites.json";
import { HttpsUrl, TravelMode } from "./common";

export const BookingSite = z.object({
  mode: TravelMode,
  name: z.string(),
  url: HttpsUrl,
  familyTips: z.array(z.string()),
});
export type BookingSite = z.infer<typeof BookingSite>;

export const BOOKING_SITES = z.array(BookingSite).parse(raw);
