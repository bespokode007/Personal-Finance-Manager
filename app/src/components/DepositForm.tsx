import type { AccountOption } from "./EntryForm";
import type { Deposit } from "@/lib/data";
import { amountInput, parseAmount } from "@/lib/money";

const iso = /^\d{4}-\d{2}-\d{2}$/;

export function readDeposit(form: FormData) {
  const amount = parseAmount(String(form.get("amount") ?? ""));
  const returnText = String(form.get("return_amount") ?? "").trim();
  const return_amount = returnText ? parseAmount(returnText) : amount;
  const from_account = String(form.get("from") ?? "");
  const given_on = String(form.get("given_on") ?? "");
  const returns_on = String(form.get("returns_on") ?? "");
  if (!amount || !return_amount || !from_account) return null;
  if (!iso.test(given_on) || !iso.test(returns_on) || returns_on < given_on) return null;
  return { amount, return_amount, from_account, given_on, returns_on };
}

export function DepositForm({ action, accounts, deposit, today, error }: {
  action: (f: FormData) => Promise<void>; accounts: AccountOption[]; deposit?: Deposit; today: string; error?: boolean;
}) {
  if (!accounts.length) return <p className="footnote">Add a bank account first, under Accounts.</p>;
  return (
    <form action={action} className="form">
      {deposit && <input type="hidden" name="id" value={deposit.id} />}
      <label className="field">
        <span>Amount given</span>
        <input name="amount" inputMode="decimal" required defaultValue={deposit ? amountInput(deposit.amount) : ""} placeholder="50000" className="input" />
      </label>
      <label className="field">
        <span>Paid from</span>
        <select name="from" defaultValue={deposit?.from_account} className="input">
          {accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
        </select>
      </label>
      <label className="field">
        <span>Date given</span>
        <input name="given_on" type="date" required defaultValue={deposit?.given_on ?? today} className="input" />
      </label>
      <label className="field">
        <span>Return date</span>
        <input name="returns_on" type="date" required defaultValue={deposit?.returns_on} className="input" />
      </label>
      <label className="field">
        <span>Exact return amount (blank = same as given)</span>
        <input name="return_amount" inputMode="decimal" defaultValue={deposit ? amountInput(deposit.return_amount) : ""} className="input" />
      </label>
      {error && <p role="alert" className="error">Check the amounts and dates. The return date can&apos;t be before the date given.</p>}
      <button className="btn-primary">Save deposit</button>
    </form>
  );
}
