import { notFound, redirect } from "next/navigation";
import { AccountForm, readAccount } from "@/components/AccountForm";
import { Back } from "@/components/Back";
import { EntryRows } from "@/components/EntryRows";
import { loadAccounts, loadEntries } from "@/lib/data";
import { formatINR, formatMoney } from "@/lib/money";
import { supabase } from "@/lib/supabase";

export const instant = false;

async function save(form: FormData) {
  "use server";
  const id = String(form.get("id"));
  const a = readAccount(form);
  if (!a) redirect(`/accounts/${encodeURIComponent(id)}?e=1`);
  const { error } = await (await supabase()).from("accounts").update(a).eq("id", id);
  if (error) throw error;
  redirect("/accounts");
}

export default async function EditAccount({ params, searchParams }: PageProps<"/accounts/[id]">) {
  const [{ id }, { e }] = await Promise.all([params, searchParams]);
  const [accounts, entries] = await Promise.all([loadAccounts(), loadEntries(id)]);
  const account = accounts.find((a) => a.id === id);
  if (!account) notFound();
  return (
    <>
      <Back href="/accounts" label="Accounts" />
      <h1 className="large-title">{account.name}</h1>
      <div className="glass card">
        <div className="footnote">Balance</div>
        <div className="hero">{account.type === "fx" ? formatMoney(account.balance, account.currency) : formatINR(account.balance)}</div>
      </div>
      {account.type !== "fx" && (
        <>
          <h2 className="section-label">Recent entries</h2>
          <div className="glass group">
            <EntryRows entries={entries} account={account.id} accounts={accounts} />
          </div>
        </>
      )}
      <h2 className="section-label">Details</h2>
      <AccountForm action={save} account={account} error={!!e} />
    </>
  );
}
