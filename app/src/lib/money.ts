// Amounts are whole paise. ₹8,42,500 is 84250000.
const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

export const formatINR = (paise: number) => inr.format(Math.round(paise / 100));

const GRAMS_PER_TROY_OZ = 31.1034768;

// shortcut: international spot price; Indian retail adds import duty and GST, so use manual override when that matters.
export function goldPerGramINR(usdPerOz: number, inrPerUsd: number) {
  const g24 = (usdPerOz * inrPerUsd) / GRAMS_PER_TROY_OZ;
  return { GOLD24: g24, GOLD22: g24 * (22 / 24) };
}
