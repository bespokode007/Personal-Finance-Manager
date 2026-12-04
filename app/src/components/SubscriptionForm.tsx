import type { Subscription } from "@/lib/data";
import { amountInput, parseAmount } from "@/lib/money";

export function readSubscription(form: FormData) {
  const name = String(form.get("name") ?? "").trim();
  const amount = parseAmount(String(form.get("amount") ?? ""));
  const cycle = String(form.get("cycle"));
  const renews_on = String(form.get("renews_on") ?? "");
  if (!name || name.length > 40 || !amount) return null;
  if (cycle !== "monthly" && cycle !== "yearly") return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(renews_on)) return null;
  return { name, amount, cycle, renews_on };
}

export function SubscriptionForm({ action, sub, error }: { action: (f: FormData) => Promise<void>; sub?: Subscription; error?: boolean }) {
  return (
    <form action={action} className="form">
      {sub && <input type="hidden" name="id" value={sub.id} />}
      <label className="field">
        <span>Name</span>
        <input name="name" required maxLength={40} defaultValue={sub?.name} placeholder="Netflix" className="input" />
      </label>
      <label className="field">
        <span>Amount</span>
        <input name="amount" inputMode="decimal" required defaultValue={sub ? amountInput(sub.amount) : ""} placeholder="649" className="input" />
      </label>
      <div className="glass seg" role="radiogroup" aria-label="Billing cycle">
        {(["monthly", "yearly"] as const).map((c) => (
          <label key={c}>
            <input type="radio" name="cycle" value={c} defaultChecked={(sub?.cycle ?? "monthly") === c} />
            {c === "monthly" ? "Monthly" : "Yearly"}
          </label>
        ))}
      </div>
      <label className="field">
        <span>Next renewal</span>
        <input name="renews_on" type="date" required defaultValue={sub?.renews_on} className="input" />
      </label>
      {error && <p role="alert" className="error">Check the name, amount and date.</p>}
      <button className="btn-primary">Save</button>
    </form>
  );
}
