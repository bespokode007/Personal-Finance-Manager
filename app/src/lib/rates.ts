import { goldPerGramINR } from "./money.ts";

// Turns the two services' replies into rupee rates. Throws if either reply isn't what we expect,
// so a bad reply never overwrites good rates.
// open.er-api.com/v6/latest/USD -> { result: "success", rates: { INR: 84.1, AED: 3.67, ... } } (units per 1 USD)
// api.gold-api.com/price/XAU -> { price: 3733.48 } (USD per troy ounce)
export function toRupeeRates(fx: unknown, gold: unknown, codes: string[]) {
  const rates = (fx as { result?: string; rates?: Record<string, number> })?.rates;
  const inrPerUsd = rates?.INR;
  const usdPerOz = (gold as { price?: number })?.price;
  if ((fx as { result?: string })?.result !== "success" || !rates || !(inrPerUsd! > 0)) throw new Error("Currency rates reply was not usable");
  if (!(usdPerOz! > 0)) throw new Error("Gold price reply was not usable");
  const out: Record<string, number> = goldPerGramINR(usdPerOz!, inrPerUsd!);
  for (const c of codes) {
    if (!(rates[c] > 0)) throw new Error(`No rate for ${c}`);
    out[c] = inrPerUsd! / rates[c]; // rupees per 1 unit of c
  }
  for (const k in out) out[k] = Math.round(out[k] * 10000) / 10000;
  return out;
}
