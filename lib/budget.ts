/**
 * Budget maths for the trip. Pure functions with no secrets, so the browser
 * (for the tracker) and the server (for the "cheapest" check) share them.
 */

export type BudgetSplit = {
  total: number;
  keptAside: number;
  forBookings: number;
};

/** Splits the total budget into a kept-aside part and the booking budget. */
export function splitBudget(total: number, keptAsideShare: number): BudgetSplit {
  const keptAside = Math.round(total * keptAsideShare);
  return { total, keptAside, forBookings: total - keptAside };
}

/** Adds up the costs of the chosen options. */
export function sumCosts(costs: number[]) {
  return costs.reduce((sum, cost) => sum + cost, 0);
}

/**
 * How much an option would take the family over their booking budget, or 0
 * if it fits. `usedByOthers` is what's already chosen, not counting any
 * option this one would replace.
 */
export function overBudgetBy(cost: number, usedByOthers: number, forBookings: number) {
  return Math.max(0, usedByOthers + cost - forBookings);
}

const rupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

/** "₹40,000" */
export function formatRupees(amount: number) {
  return rupees.format(amount);
}
