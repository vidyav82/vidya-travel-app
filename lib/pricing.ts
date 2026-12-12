/**
 * Group totals for tickets, stays and tours. Pure functions, shared by the
 * server and the browser.
 */

export type Travellers = { adults: number; children: number[]; seniors: number };

export type GroupPrice = {
  /** Approximate total for the whole group, in rupees. */
  total: number;
  /** Groups whose own price wasn't in the data, so the adult price was used. */
  adultPriceUsedFor: ("children" | "seniors")[];
};

/**
 * Prices a ticket or tour for the whole group. Children and seniors pay
 * their own price when the data has one; otherwise the adult price is used
 * and the result says so.
 */
export function priceForGroup(
  travellers: Travellers,
  prices: { adult: number; child?: number; senior?: number },
): GroupPrice {
  const childCount = travellers.children.length;
  const adultPriceUsedFor: GroupPrice["adultPriceUsedFor"] = [];
  if (childCount > 0 && prices.child === undefined) adultPriceUsedFor.push("children");
  if (travellers.seniors > 0 && prices.senior === undefined) adultPriceUsedFor.push("seniors");
  const total =
    travellers.adults * prices.adult +
    childCount * (prices.child ?? prices.adult) +
    travellers.seniors * (prices.senior ?? prices.adult);
  return { total, adultPriceUsedFor };
}

/** Rooms suggested for the group: children share with the grown-ups. */
export function suggestRooms(travellers: Travellers, travellersPerRoom: number) {
  return Math.max(1, Math.ceil((travellers.adults + travellers.seniors) / travellersPerRoom));
}

export function stayTotal(pricePerRoomNight: number, rooms: number, nights: number) {
  return pricePerRoomNight * rooms * nights;
}

/** The most tours that fit: fewer on travel days (the first and last). */
export function maxTours(days: number, perDay: number, onTravelDay: number) {
  if (days <= 1) return onTravelDay;
  return onTravelDay * 2 + perDay * (days - 2);
}
