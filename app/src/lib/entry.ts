import { parseAmount } from "./money.ts";

// shortcut: fixed category names (budget limits are editable); add a categories table if you need new ones.
export const CATEGORIES = {
  expense: ["Food", "Household", "Subscriptions", "Personal", "Savings", "Other"],
  income: ["Salary", "Agency", "Gift", "Other"],
} as const;

export type EntryType = "expense" | "income" | "transfer";
export type Entry = {
  id: string;
  type: EntryType;
  amount: number;
  from_account: string | null;
  to_account: string | null;
  category: string | null;
  date: string;
  note: string | null;
  added_by: string;
  is_agency: boolean;
  qardan_id?: string | null;
};
export type EntryRow = Omit<Entry, "id" | "added_by" | "qardan_id">;

// Validates a posted entry. Returns the row to save, or a message for the person.
export function readEntry(form: FormData): EntryRow | string {
  const type = String(form.get("type")) as EntryType;
  if (type !== "expense" && type !== "income" && type !== "transfer") return "Pick expense, income or transfer.";
  const amount = parseAmount(String(form.get("amount") ?? ""));
  if (!amount) return "Enter an amount above zero.";
  const from = String(form.get("from") ?? "") || null;
  const to = String(form.get("to") ?? "") || null;
  const date = String(form.get("date") ?? "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(Date.parse(date))) return "Pick a date.";
  const note = String(form.get("note") ?? "").trim().slice(0, 200) || null;
  const is_agency = form.get("agency") === "on";

  if (type === "transfer") {
    if (!from || !to) return "Pick both accounts.";
    if (from === to) return "Pick two different accounts.";
    return { type, amount, from_account: from, to_account: to, category: null, date, note, is_agency };
  }
  const category = String(form.get("category") ?? "");
  if (!(CATEGORIES[type] as readonly string[]).includes(category)) return "Pick a category.";
  const account = type === "expense" ? from : to;
  if (!account) return "Pick an account.";
  return {
    type, amount, category, date, note, is_agency,
    from_account: type === "expense" ? account : null,
    to_account: type === "income" ? account : null,
  };
}

// Net change per account from a list of entries: money in is +, money out is −.
export function deltas(entries: Pick<Entry, "amount" | "from_account" | "to_account">[]) {
  const d = new Map<string, number>();
  const add = (id: string | null, n: number) => id && d.set(id, (d.get(id) ?? 0) + n);
  for (const e of entries) {
    add(e.to_account, Number(e.amount));
    add(e.from_account, -Number(e.amount));
  }
  return d;
}
