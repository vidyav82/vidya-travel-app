import { z } from "zod";
import raw from "@/data/indian-cities.json";

export const City = z.object({
  id: z.string(),
  name: z.string(),
  state: z.string(),
  region: z.string(),
  aliases: z.array(z.string()).optional(),
});
export type City = z.infer<typeof City>;

/** Every Indian city and town the app knows, checked against the schema. */
export const CITIES = z.array(City).parse(raw);

function normalise(text: string) {
  return text.trim().toLowerCase().replace(/\s+/g, " ");
}

/**
 * Finds an Indian city from what the family typed. Accepts the name, a
 * former or common name (Bangalore, Mysore), or "Name, State" as offered by
 * the suggestions. Returns undefined for anything else, including places
 * outside India.
 */
export function findCity(typed: string): City | undefined {
  const [namePart = "", statePart] = typed.split(",");
  return CITIES.find((city) => {
    const names = [city.name, ...(city.aliases ?? [])].map(normalise);
    const stateMatches = statePart === undefined || normalise(statePart) === normalise(city.state);
    return names.includes(normalise(namePart)) && stateMatches;
  });
}

export function cityById(id: string): City | undefined {
  return CITIES.find((city) => city.id === id);
}
