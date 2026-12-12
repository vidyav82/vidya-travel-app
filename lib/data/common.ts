import { z } from "zod";

/** Shared building blocks for the data-file schemas. */

export const Tag = z.enum(["budget", "standard", "comfort"]);
export type Tag = z.infer<typeof Tag>;

export const TravelMode = z.enum([
  "train",
  "bus",
  "flight",
  "private-car",
  "shared-cab",
]);
export type TravelMode = z.infer<typeof TravelMode>;

export const SeasonType = z.enum(["summer", "monsoon", "post-monsoon", "winter"]);
export type SeasonType = z.infer<typeof SeasonType>;

export const Temperature = z.enum(["hot", "warm", "mild", "cool", "cold"]);
export type Temperature = z.infer<typeof Temperature>;

/** Only https links go in the data files. */
export const HttpsUrl = z
  .url()
  .refine((url) => url.startsWith("https://"), "Use an https:// link");

/** When an entry was last checked by a person, e.g. "2026-12". */
export const LastChecked = z.string().regex(/^\d{4}-\d{2}$/, "Use YYYY-MM");
