import { z } from "zod";
import raw from "@/data/budget-rules.json";

export const BudgetRules = z.object({
  keptAsideShare: z.number().min(0).max(0.9),
  keptAsideLabel: z.string(),
  travellersPerRoom: z.number().int().min(1),
  maxToursPerDay: z.number().int().min(0),
  maxToursOnTravelDay: z.number().int().min(0),
  familyLimits: z.object({
    firstAndLastDayTravelMinutes: z.number().int().positive(),
    middleDayTravelMinutes: z.number().int().positive(),
    minRestMinutes: z.number().int().positive(),
    latestActivityHour: z.number().int().min(12).max(23),
  }),
});
export type BudgetRules = z.infer<typeof BudgetRules>;

export const BUDGET_RULES = BudgetRules.parse(raw);
