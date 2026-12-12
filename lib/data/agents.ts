import { z } from "zod";
import raw from "@/data/booking-agents.json";
import { LastChecked, TravelMode } from "./common";

/** A booking agent that publishes these contact details itself. */
export const BookingAgent = z.object({
  id: z.string(),
  city: z.string(),
  name: z.string(),
  phone: z.string(),
  email: z.email().optional(),
  languages: z.array(z.string()).min(1),
  books: z.array(TravelMode).min(1),
  lastChecked: LastChecked,
});
export type BookingAgent = z.infer<typeof BookingAgent>;

export const BOOKING_AGENTS = z.array(BookingAgent).parse(raw);

export function agentsIn(cityId: string) {
  return BOOKING_AGENTS.filter((agent) => agent.city === cityId);
}
