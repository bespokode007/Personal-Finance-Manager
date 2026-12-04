// Amounts are whole minor units (paise for INR). ₹8,42,500 is 84250000.
const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

export const formatINR = (paise: number) => inr.format(Math.round(paise / 100));

export const formatMoney = (minor: number, currency: string) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency }).format(minor / 100);

// "8,42,500.5" or "₹ 1200" -> minor units; null when it isn't a plain non-negative amount.
export function parseAmount(text: string): number | null {
  const t = text.replace(/[,₹\s]/g, '');
  if (!/^\d+(\.\d{1,2})?$/.test(t)) return null;
  const [whole, frac = ''] = t.split('.');
  return Number(whole) * 100 + Number(frac.padEnd(2, '0'));
}

// Minor units back to an editable string: 84250050 -> "842500.50", 100 -> "1".
export const amountInput = (minor: number) => (minor % 100 ? (minor / 100).toFixed(2) : String(minor / 100));

// Foreign minor units (cents) × rupees per unit = paise.
export const fxToPaise = (minor: number, inrPerUnit: number) => Math.round(minor * inrPerUnit);

export const goldToPaise = (grams: number, inrPerGram: number) => Math.round(grams * inrPerGram * 100);

const GRAMS_PER_TROY_OZ = 31.1034768;

// shortcut: international spot price; Indian retail adds import duty and GST, so use manual override when that matters.
export function goldPerGramINR(usdPerOz: number, inrPerUsd: number) {
  const g24 = (usdPerOz * inrPerUsd) / GRAMS_PER_TROY_OZ;
  return { GOLD24: g24, GOLD22: g24 * (22 / 24) };
}
