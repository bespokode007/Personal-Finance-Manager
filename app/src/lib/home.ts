import { daysBetween, nextRenewal } from "./dates.ts";
import type { Entry } from "./entry.ts";

// Money in and out for a month. Transfers (including Qardan Hasana) only move money, so they don't count.
export function monthInOut(entries: Pick<Entry, "type" | "amount" | "date" | "is_agency">[], month: string, agency?: boolean) {
  let inn = 0, out = 0;
  for (const e of entries) {
    if (e.date.slice(0, 7) !== month.slice(0, 7)) continue;
    if (agency !== undefined && e.is_agency !== agency) continue;
    if (e.type === "income") inn += e.amount;
    if (e.type === "expense") out += e.amount;
  }
  return { in: inn, out };
}

export type Upcoming = { kind: "qardan" | "renewal"; id: string; title: string; date: string; amount: number; days: number; soon: boolean };

// Renewals and Qardan Hasana returns in the next `horizon` days (overdue returns included), soonest first.
// "soon" is the in-app reminder: 3 days or less before.
export function upcoming(
  subs: { id: string; name: string; amount: number; cycle: "monthly" | "yearly"; renews_on: string }[],
  deposits: { id: string; return_amount: number; returns_on: string; status: string }[],
  today: string,
  horizon = 30,
): Upcoming[] {
  const items: Upcoming[] = [];
  for (const s of subs) {
    const date = nextRenewal(s.renews_on, s.cycle, today);
    const days = daysBetween(today, date);
    if (days <= horizon) items.push({ kind: "renewal", id: s.id, title: s.name, date, amount: s.amount, days, soon: days <= 3 });
  }
  for (const d of deposits) {
    if (d.status !== "active") continue;
    const days = daysBetween(today, d.returns_on);
    if (days <= horizon) items.push({ kind: "qardan", id: d.id, title: "Husaini Qardan Hasana return", date: d.returns_on, amount: d.return_amount, days, soon: days <= 3 });
  }
  return items.sort((a, b) => a.date.localeCompare(b.date));
}

// Last n months as "YYYY-MM-01", oldest first.
export function lastMonths(month: string, n: number) {
  const [y, m] = month.split("-").map(Number);
  return Array.from({ length: n }, (_, i) => {
    const t = y * 12 + (m - 1) - (n - 1 - i);
    return `${Math.floor(t / 12)}-${String((t % 12) + 1).padStart(2, "0")}-01`;
  });
}
