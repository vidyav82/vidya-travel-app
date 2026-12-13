import { z } from "zod";

/**
 * Currency conversion with Frankfurter (https://frankfurter.dev): free, no
 * key, European Central Bank rates updated once a working day. Server only:
 * the chat's convertCurrency tool calls this. Only the amount and the two
 * currency codes are sent, nothing about the family.
 */

export const CurrencyCode = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z]{3}$/, "A three-letter currency code, such as INR or USD");

/** What the tool asks for. Up to 100 crore, which covers any family trip. */
export const ConversionRequest = z.object({
  amount: z.number().positive().max(1_000_000_000).describe("The amount to convert"),
  from: CurrencyCode.describe("Currency of the amount, such as INR"),
  to: CurrencyCode.describe("Currency to convert to, such as USD"),
});
export type ConversionRequest = z.infer<typeof ConversionRequest>;

const FrankfurterReply = z.object({
  amount: z.number(),
  base: z.string(),
  date: z.iso.date(),
  rates: z.record(z.string(), z.number()),
});

export type Conversion =
  | { ok: true; amount: number; from: string; to: string; result: number; rateDate: string }
  | { ok: false; reason: string };

const UNAVAILABLE = "The exchange rate isn't available right now.";

export async function convertCurrency({ amount, from, to }: ConversionRequest): Promise<Conversion> {
  if (from === to) {
    return { ok: false, reason: "Both currencies are the same." };
  }
  const url = `https://api.frankfurter.dev/v1/latest?${new URLSearchParams({
    amount: String(amount),
    base: from,
    symbols: to,
  })}`;
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(5_000),
      next: { revalidate: 3600 }, // reuse a rate for an hour
    });
    if (res.status === 404 || res.status === 422) {
      return { ok: false, reason: `We don't have a rate between ${from} and ${to}.` };
    }
    if (!res.ok) return { ok: false, reason: UNAVAILABLE };

    const reply = FrankfurterReply.safeParse(await res.json());
    const result = reply.success ? reply.data.rates[to] : undefined;
    if (!reply.success || result === undefined) return { ok: false, reason: UNAVAILABLE };

    return { ok: true, amount, from, to, result: Math.round(result * 100) / 100, rateDate: reply.data.date };
  } catch {
    return { ok: false, reason: UNAVAILABLE };
  }
}
