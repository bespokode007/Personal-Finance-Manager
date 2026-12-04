"use server";
import { redirect } from "next/navigation";
import { loadAccounts } from "./data";
import { readEntry } from "./entry";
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
