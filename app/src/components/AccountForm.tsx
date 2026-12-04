import type { Account } from "@/lib/data";
import { amountInput, parseAmount } from "@/lib/money";

const types = [["bank", "Bank"], ["cash", "Cash"], ["fx", "Foreign"]] as const;

// Validates the posted form; null means something is wrong.
export function readAccount(form: FormData) {
  const type = String(form.get("type"));
  const name = String(form.get("name") ?? "").trim();
  const currency = type === "fx" ? String(form.get("currency") ?? "").trim().toUpperCase() : "INR";
  const last4 = type === "bank" ? String(form.get("last4") ?? "").trim() : "";
  const opening_balance = parseAmount(String(form.get("opening") ?? ""));
  if (!types.some(([t]) => t === type) || !name || name.length > 40) return null;
  if (!/^[A-Z]{3}$/.test(currency) || (type === "fx" && currency === "INR")) return null;
  if (last4 && !/^\d{4}$/.test(last4)) return null;
  if (opening_balance === null) return null;
  return { type, name, currency, last4: last4 || null, opening_balance };
}

export function AccountForm({ action, account, error }: { action: (f: FormData) => Promise<void>; account?: Account; error?: boolean }) {
  return (
    <form action={action} className="form">
      {account && <input type="hidden" name="id" value={account.id} />}
      <div className="glass seg" role="radiogroup" aria-label="Account type">
        {types.map(([v, label]) => (
          <label key={v}>
            <input type="radio" name="type" value={v} defaultChecked={(account?.type ?? "bank") === v} />
            {label}
          </label>
        ))}
      </div>
      <label className="field">
        <span>Name</span>
        <input name="name" required maxLength={40} defaultValue={account?.name} placeholder="Bank 1 (salary)" className="input" />
      </label>
      <label className="field only-bank">
        <span>Last 4 digits (optional)</span>
        <input name="last4" inputMode="numeric" pattern="\d{4}" maxLength={4} defaultValue={account?.last4 ?? ""} className="input" />
      </label>
      <label className="field only-fx">
        <span>Currency code</span>
        <input name="currency" list="currencies" maxLength={3} defaultValue={account?.type === "fx" ? account.currency : ""} placeholder="USD" className="input" style={{ textTransform: "uppercase" }} />
        <datalist id="currencies">{["USD", "AED", "SAR", "EUR", "GBP"].map((c) => <option key={c} value={c} />)}</datalist>
      </label>
      <label className="field">
        <span>{account ? "Opening balance" : "Balance today"}</span>
        <input name="opening" inputMode="decimal" required defaultValue={account ? amountInput(account.opening_balance) : ""} placeholder="0" className="input" />
      </label>
      {error && <p role="alert" className="error">Check the name, amount and currency code.</p>}
      <button className="btn-primary">Save</button>
    </form>
  );
}
