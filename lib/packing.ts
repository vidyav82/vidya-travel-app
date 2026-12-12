import type { EmergencyKit, PackingItem } from "@/lib/data/packing";
import type { SeasonEntry } from "@/lib/data/seasons";
import type { Travellers } from "@/lib/pricing";

type Guide = {
  general: PackingItem[];
  byTemperature: Record<SeasonEntry["temperature"], PackingItem[]>;
  rain: PackingItem[];
};

function forTheseTravellers(items: PackingItem[], travellers: Travellers) {
  return items.filter(
    (entry) =>
      entry.for === "everyone" ||
      (entry.for === "children" && travellers.children.length > 0) ||
      (entry.for === "seniors" && travellers.seniors > 0),
  );
}

function withoutRepeats(items: PackingItem[]) {
  const seen = new Set<string>();
  return items.filter((entry) => !seen.has(entry.item) && seen.add(entry.item));
}

/**
 * Builds the clothes list and emergency kit for the trip's seasons and
 * travellers. With no season data, only the general list is returned.
 */
export function buildPackingList(
  seasons: SeasonEntry[],
  travellers: Travellers,
  guide: Guide,
  kit: EmergencyKit,
) {
  const seasonal = seasons.flatMap((season) => [
    ...guide.byTemperature[season.temperature],
    ...(season.rain ? guide.rain : []),
  ]);
  return {
    clothes: forTheseTravellers(withoutRepeats([...seasonal, ...guide.general]), travellers),
    kit: {
      medicines: forTheseTravellers(kit.medicines, travellers),
      firstAid: forTheseTravellers(kit.firstAid, travellers),
      documents: forTheseTravellers(kit.documents, travellers),
      contacts: forTheseTravellers(kit.contacts, travellers),
    },
  };
}
