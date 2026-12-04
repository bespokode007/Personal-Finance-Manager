import { CATEGORIES, type Entry } from "./entry.ts";
import { formatINR } from "./money.ts";

// Envelopes are the expense categories, minus the catch-all.
export const ENVELOPES = CATEGORIES.expense.filter((c) => c !== "Other");

export type Level = "ok" | "warn" | "over";

// Amber from 80%, red once over. Text always says it too, never colour alone.
export function envelopeStatus(spent: number, limit: number): { pct: number; level: Level; text: string } {
  if (limit <= 0) return { pct: spent > 0 ? 100 : 0, level: spent > 0 ? "over" : "ok", text: spent > 0 ? `${formatINR(spent)} spent, no budget` : "No budget set" };
  const pct = Math.min(100, (spent / limit) * 100);
  if (spent > limit) return { pct, level: "over", text: `${formatINR(spent - limit)} over` };
  return { pct, level: spent >= limit * 0.8 ? "warn" : "ok", text: `${formatINR(limit - spent)} left` };
}

// Household spending per category for one month (agency entries kept out).
export function spentByCategory(entries: Pick<Entry, "type" | "amount" | "category" | "date" | "is_agency">[], month: string) {
  const m = new Map<string, number>();
  for (const e of entries) {
    if (e.type !== "expense" || e.is_agency || !e.category || e.date.slice(0, 7) !== month.slice(0, 7)) continue;
    m.set(e.category, (m.get(e.category) ?? 0) + e.amount);
  }
  return m;
}
