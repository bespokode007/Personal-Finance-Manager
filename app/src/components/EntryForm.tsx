"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { deleteEntry, saveEntry } from "@/lib/actions";
import { CATEGORIES, type Entry, type EntryType } from "@/lib/entry";
import { amountInput } from "@/lib/money";
import s from "./EntryForm.module.css";

export type AccountOption = { id: string; name: string };

const LAST = "om.lastAccount";
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

// Shared by the Add sheet (no entry) and the edit page. Calls onDone after a save or delete.
export function EntryForm({ accounts, entry, formId, onDone }: { accounts: AccountOption[]; entry?: Entry; formId: string; onDone: () => void }) {
  const router = useRouter();
  const [type, setType] = useState<EntryType>(entry?.type ?? "expense");
  const [category, setCategory] = useState(entry?.category ?? "");
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  // The Add sheet only renders in the browser; on the edit page the entry's own accounts win anyway.
  const [last] = useState(() => {
    try {
      return typeof window === "undefined" ? "" : (localStorage.getItem(LAST) ?? "");
    } catch {
      return "";
    }
  });

  const fallback = accounts.some((a) => a.id === last) ? last : accounts[0]?.id;
  const from = entry?.from_account ?? fallback;
  const to = entry?.to_account ?? (type === "transfer" ? accounts.find((a) => a.id !== fallback)?.id : fallback);

  async function submit(form: FormData) {
    setError("");
    const msg = await saveEntry(form);
    if (msg) return setError(msg);
    try {
      localStorage.setItem(LAST, String(form.get(type === "income" ? "to" : "from")));
    } catch {}
    router.refresh();
    onDone();
  }

  async function remove() {
    if (!entry) return;
    if (!confirmDelete) return setConfirmDelete(true);
    const msg = await deleteEntry(entry.id);
    if (msg) return setError(msg);
    router.refresh();
    onDone();
  }

  if (!accounts.length) return <p className="footnote" style={{ textAlign: "center" }}>Add a bank or cash account first, under Accounts.</p>;

  const picker = (name: "from" | "to", label: string, value?: string | null) => (
    <label className="field">
      <span>{label}</span>
      <select key={`${name}-${type}-${value}`} name={name} defaultValue={value ?? undefined} className="input">
        {accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
      </select>
    </label>
  );

  return (
    <form id={formId} action={submit} className="form">
      {entry && <input type="hidden" name="id" value={entry.id} />}
      <input type="hidden" name="type" value={type} />
      <div className="glass seg" role="radiogroup" aria-label="Entry type">
        {(["expense", "income", "transfer"] as const).map((t) => (
          <label key={t}>
            <input type="radio" name="kind" checked={type === t} onChange={() => { setType(t); setCategory(""); }} />
            {t[0].toUpperCase() + t.slice(1)}
          </label>
        ))}
      </div>

      <label className={s.amount}>
        <span className="sr-only">Amount in rupees</span>
        <span aria-hidden="true">₹</span>
        <input name="amount" inputMode="decimal" required autoFocus={!entry} autoComplete="off" placeholder="0" defaultValue={entry ? amountInput(entry.amount) : ""} />
      </label>

      {type !== "transfer" && (
        <div className={s.chips} role="radiogroup" aria-label="Category">
          {CATEGORIES[type].map((c) => (
            <label key={c} className={category === c ? `${s.chip} ${s.on}` : s.chip}>
              <input type="radio" name="category" value={c} checked={category === c} onChange={() => setCategory(c)} required />
              {c}
            </label>
          ))}
        </div>
      )}

      {type === "expense" && picker("from", "Paid from", from)}
      {type === "income" && picker("to", "Paid into", to)}
      {type === "transfer" && (
        <>
          {picker("from", "From", from)}
          {picker("to", "To", to)}
        </>
      )}

      <label className="field">
        <span>Date</span>
        <input name="date" type="date" required defaultValue={entry?.date ?? today()} className="input" />
      </label>
      <label className="field">
        <span>Note (optional)</span>
        <input name="note" maxLength={200} defaultValue={entry?.note ?? ""} className="input" />
      </label>
      <label className={s.toggle}>
        <input type="checkbox" name="agency" defaultChecked={entry?.is_agency} />
        <span>Agency<span className="footnote">Kept out of the household budget</span></span>
      </label>

      {error && <p role="alert" className="error">{error}</p>}
      {entry && (
        <button type="button" onClick={remove} className="head-btn" style={{ color: "var(--danger-text)" }}>
          {confirmDelete ? "Tap again to delete this entry" : "Delete entry"}
        </button>
      )}
    </form>
  );
}
