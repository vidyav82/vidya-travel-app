import { z } from "zod";
import guideRaw from "@/data/packing-guide.json";
import kitRaw from "@/data/emergency-kit.json";
import { Temperature } from "./common";

export const PackingItem = z.object({
  item: z.string(),
  for: z.enum(["everyone", "children", "seniors"]),
});
export type PackingItem = z.infer<typeof PackingItem>;

export const PackingGuide = z.object({
  general: z.array(PackingItem),
  byTemperature: z.record(Temperature, z.array(PackingItem)),
  rain: z.array(PackingItem),
});

export const EmergencyKit = z.object({
  /** India's single emergency number, shown with the Google Maps links. */
  emergencyNumber: z.object({ number: z.string().regex(/^\d{3}$/), label: z.string() }),
  medicines: z.array(PackingItem),
  firstAid: z.array(PackingItem),
  documents: z.array(PackingItem),
  contacts: z.array(PackingItem),
});
export type EmergencyKit = z.infer<typeof EmergencyKit>;

export const PACKING_GUIDE = PackingGuide.parse(guideRaw);
export const EMERGENCY_KIT = EmergencyKit.parse(kitRaw);
