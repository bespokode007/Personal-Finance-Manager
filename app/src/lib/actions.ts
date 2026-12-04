"use server";
import { redirect } from "next/navigation";
import { loadAccounts } from "./data";
import { readEntry } from "./entry";
import { toRupeeRates } from "./rates";
import { supabase } from "./supabase";

const uuid = /^[0-9a-f-]{36}$/i;

// Returns an error message, or null when saved.
export async function saveEntry(form: FormData): Promise<string | null> {
  const row = readEntry(form);
  if (typeof row === "string") return row;
  const id = String(form.get("id") ?? "");
  const db = await supabase();
  const { error } = id && uuid.test(id) ? await db.from("transactions").update(row).eq("id", id) : await db.from("transactions").insert(row);
  if (error) {
    console.error("save entry failed:", error.message);
    return "Couldn't save. Check your connection and try again.";
  }
  return null;
}

export async function deleteEntry(id: string): Promise<string | null> {
  if (!uuid.test(id)) return "Unknown entry.";
  const { error } = await (await supabase()).from("transactions").delete().eq("id", id);
  if (error) {
    console.error("delete entry failed:", error.message);
    return "Couldn't delete. Try again.";
  }
  return null;
}

// Accounts for the Add sheet, fetched when it opens rather than on every screen.
// shortcut: entries are INR-only in v1, so foreign-currency accounts are left out.
export async function entryAccounts() {
  return (await loadAccounts()).filter((a) => a.type !== "fx").map(({ id, name }) => ({ id, name }));
}

export async function lock() {
  await (await supabase()).auth.signOut();
  redirect("/login");
}

// Fetches gold and currency rates on demand. On any failure the old rates stay and the message says so.
export async function syncRates(): Promise<string | null> {
  try {
    const codes = [...new Set((await loadAccounts()).filter((a) => a.type === "fx").map((a) => a.currency))];
    const get = async (url: string) => {
      const r = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(8000) });
      if (!r.ok) throw new Error(`${url} answered ${r.status}`);
      return r.json();
    };
    const [fx, gold] = await Promise.all([get("https://open.er-api.com/v6/latest/USD"), get("https://api.gold-api.com/price/XAU")]);
    const rates = toRupeeRates(fx, gold, codes);
    const synced_at = new Date().toISOString();
    const { error } = await (await supabase()).from("rates").upsert(Object.entries(rates).map(([code, inr_value]) => ({ code, inr_value, synced_at, is_manual: false })));
    if (error) throw error;
    return null;
  } catch (e) {
    console.error("rate sync failed:", e);
    return "Couldn't sync rates just now. Your last rates are kept; you can also set them by hand.";
  }
}
