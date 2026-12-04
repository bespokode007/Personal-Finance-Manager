import { deltas, type Entry } from "./entry";
import { fxToPaise, goldToPaise, parseAmount } from "./money";
import { supabase } from "./supabase";

export type Account = {
  id: string;
  type: "bank" | "cash" | "fx";
  name: string;
  currency: string;
  last4: string | null;
  opening_balance: number;
  balance: number;
};
export type Rate = { code: string; inr_value: number; synced_at: string; is_manual: boolean };
export type GoldItem = { id: string; name: string; grams: number; purity: "22K" | "24K"; bought_on: string | null; paid: number | null };

export async function loadAccounts(): Promise<Account[]> {
  const db = await supabase();
  const [acc, tx] = await Promise.all([
    db.from("accounts").select("*").order("created_at"),
    db.from("transactions").select("amount, from_account, to_account"),
  ]);
  if (acc.error) throw acc.error;
  if (tx.error) throw tx.error;
  // shortcut: sums every entry in JS; move to a SQL view once there are tens of thousands of entries.
  const delta = deltas(tx.data);
  return acc.data.map((a) => ({ ...a, opening_balance: Number(a.opening_balance), balance: Number(a.opening_balance) + (delta.get(a.id) ?? 0) }));
}

export async function loadRates(): Promise<Map<string, Rate>> {
  const { data, error } = await (await supabase()).from("rates").select("*");
  if (error) throw error;
  return new Map(data.map((r) => [r.code, { ...r, inr_value: Number(r.inr_value) }]));
}

export async function loadGold(): Promise<GoldItem[]> {
  const { data, error } = await (await supabase()).from("gold_items").select("*").order("bought_on", { ascending: false, nullsFirst: false });
  if (error) throw error;
  return data.map((g) => ({ ...g, grams: Number(g.grams), paid: g.paid == null ? null : Number(g.paid) }));
}

// INR value in paise, or null when the needed rate is missing.
export function accountINR(a: Account, rates: Map<string, Rate>) {
  if (a.currency === "INR") return a.balance;
  const r = rates.get(a.currency);
  return r ? fxToPaise(a.balance, r.inr_value) : null;
}

export function goldINR(g: GoldItem, rates: Map<string, Rate>) {
  const r = rates.get(g.purity === "24K" ? "GOLD24" : "GOLD22");
  return r ? goldToPaise(g.grams, r.inr_value) : null;
}

export const shortDate = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });

export async function loadEntries(accountId?: string, limit = 50): Promise<Entry[]> {
  let q = (await supabase()).from("transactions").select("*").order("date", { ascending: false }).order("created_at", { ascending: false }).limit(limit);
  if (accountId && !/^[0-9a-f-]{36}$/i.test(accountId)) return []; // it goes into the filter text below
  if (accountId) q = q.or(`from_account.eq.${accountId},to_account.eq.${accountId}`);
  const { data, error } = await q;
  if (error) throw error;
  return data.map((e) => ({ ...e, amount: Number(e.amount) }));
}

export async function loadEntry(id: string): Promise<Entry | null> {
  const { data, error } = await (await supabase()).from("transactions").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  return data && { ...data, amount: Number(data.amount) };
}

// Entries on or after a date, oldest month first is not needed: callers group them.
export async function loadEntriesSince(from: string): Promise<Entry[]> {
  const { data, error } = await (await supabase()).from("transactions").select("*").gte("date", from).order("date", { ascending: false });
  if (error) throw error;
  return data.map((e) => ({ ...e, amount: Number(e.amount) }));
}

export type Budget = { category: string; limit_amount: number };

// This month's limits; if none are set yet, the most recent earlier month's carry forward.
export async function loadBudgets(month: string): Promise<{ month: string | null; rows: Budget[] }> {
  const { data, error } = await (await supabase()).from("budgets").select("month, category, limit_amount").lte("month", month).order("month", { ascending: false }).limit(50);
  if (error) throw error;
  const latest = data[0]?.month ?? null;
  return { month: latest, rows: data.filter((b) => b.month === latest).map((b) => ({ category: b.category, limit_amount: Number(b.limit_amount) })) };
}

export type Subscription = { id: string; name: string; amount: number; cycle: "monthly" | "yearly"; renews_on: string };

export async function loadSubscriptions(): Promise<Subscription[]> {
  const { data, error } = await (await supabase()).from("subscriptions").select("*").order("renews_on");
  if (error) throw error;
  return data.map((s) => ({ ...s, amount: Number(s.amount) }));
}

export type Deposit = {
  id: string; amount: number; from_account: string; given_on: string; returns_on: string; return_amount: number; status: "active" | "returned";
};

export async function loadDeposits(): Promise<Deposit[]> {
  const { data, error } = await (await supabase()).from("qardan_deposits").select("*").order("returns_on");
  if (error) throw error;
  return data.map((d) => ({ ...d, amount: Number(d.amount), return_amount: Number(d.return_amount) }));
}

// Newest synced (not hand-set) time, as "4 Dec, 5:30 pm" India time.
export function lastSynced(rates: Map<string, Rate>) {
  const t = [...rates.values()].filter((r) => !r.is_manual).map((r) => r.synced_at).sort().pop();
  return t ? new Date(t).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" }) : null;
}

// Search and filter for the Activity screen. Newest 200 matches.
export async function searchEntries(q: string, show: "all" | "household" | "agency"): Promise<Entry[]> {
  let query = (await supabase()).from("transactions").select("*").order("date", { ascending: false }).order("created_at", { ascending: false }).limit(200);
  if (show !== "all") query = query.eq("is_agency", show === "agency");
  // Characters that would break the filter text are dropped; the rest is matched anywhere in note or category.
  const text = q.replace(/[,()*%\:."']/g, " ").trim().slice(0, 60);
  if (text) {
    const paise = parseAmount(q.trim());
    query = query.or([`note.ilike.*${text}*`, `category.ilike.*${text}*`, ...(paise ? [`amount.eq.${paise}`] : [])].join(","));
  }
  const { data, error } = await query;
  if (error) throw error;
  return data.map((e) => ({ ...e, amount: Number(e.amount) }));
}
