import { connection } from "next/server";
import { notFound, redirect } from "next/navigation";
import { Back } from "@/components/Back";
import { ConfirmButton } from "@/components/ConfirmButton";
import { DepositForm, readDeposit } from "@/components/DepositForm";
import { loadAccounts, loadDeposits, shortDate } from "@/lib/data";
import { todayIST } from "@/lib/dates";
import { formatINR } from "@/lib/money";
import { supabase } from "@/lib/supabase";

export const instant = false;

async function save(form: FormData) {
  "use server";
  const id = String(form.get("id"));
  const d = readDeposit(form);
  if (!d) redirect(`/qardan/${encodeURIComponent(id)}?e=1`);
  const db = await supabase();
  const { error } = await db.from("qardan_deposits").update(d).eq("id", id);
  if (error) throw error;
  // Keep the "given" money movement in step with the deposit.
  const tx = await db.from("transactions").update({ amount: d.amount, from_account: d.from_account, date: d.given_on })
    .eq("qardan_id", id).not("from_account", "is", null);
  if (tx.error) throw tx.error;
  redirect("/qardan");
}

async function markReturned(form: FormData) {
  "use server";
  const id = String(form.get("id"));
  const to = String(form.get("to") ?? "");
  const date = String(form.get("date") ?? "");
  if (!to || !/^\d{4}-\d{2}-\d{2}$/.test(date)) redirect(`/qardan/${encodeURIComponent(id)}?e=1`);
  const db = await supabase();
  const { data: dep, error } = await db.from("qardan_deposits").select("return_amount, status").eq("id", id).single();
  if (error) throw error;
  if (dep.status === "returned") redirect("/qardan"); // a second tap must not add the money twice
  const tx = await db.from("transactions").insert({
    type: "transfer", amount: dep.return_amount, from_account: null, to_account: to, qardan_id: id, date, note: "Husaini Qardan Hasana returned",
  });
  if (tx.error) throw tx.error;
  const up = await db.from("qardan_deposits").update({ status: "returned" }).eq("id", id);
  if (up.error) throw up.error;
  redirect("/qardan");
}

async function remove(form: FormData) {
  "use server";
  const id = String(form.get("id"));
  const db = await supabase();
  const tx = await db.from("transactions").delete().eq("qardan_id", id);
  if (tx.error) throw tx.error;
  const { error } = await db.from("qardan_deposits").delete().eq("id", id);
  if (error) throw error;
  redirect("/qardan");
}

export default async function DepositPage({ params, searchParams }: PageProps<"/qardan/[id]">) {
  await connection();
  const [{ id }, { e }, deposits, accounts] = await Promise.all([params, searchParams, loadDeposits(), loadAccounts()]);
  const d = deposits.find((x) => x.id === id);
  if (!d) notFound();
  const banks = accounts.filter((a) => a.type === "bank");
  const today = todayIST();
  return (
    <>
      <Back href="/qardan" label="Qardan Hasana" />
      <h1 className="large-title">{formatINR(d.amount)}</h1>
      {d.status === "active" ? (
        <>
          <form action={markReturned} className="glass card form" style={{ textAlign: "left" }}>
            <input type="hidden" name="id" value={d.id} />
            <div style={{ fontWeight: 600 }}>Mark returned</div>
            <label className="field">
              <span>{formatINR(d.return_amount)} received into</span>
              <select name="to" defaultValue={d.from_account} className="input">
                {banks.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
            </label>
            <label className="field">
              <span>Date received</span>
              <input name="date" type="date" required defaultValue={today > d.returns_on ? d.returns_on : today} className="input" />
            </label>
            <button className="btn-primary" style={{ background: "var(--qardan)" }}>Mark returned</button>
          </form>
          <h2 className="section-label">Details</h2>
          <DepositForm action={save} accounts={banks} deposit={d} today={today} error={!!e} />
        </>
      ) : (
        <p className="footnote">Returned. Given {shortDate(d.given_on)}, due back {shortDate(d.returns_on)}, {formatINR(d.return_amount)} returned.</p>
      )}
      <form action={remove} style={{ marginTop: 12 }}>
        <input type="hidden" name="id" value={d.id} />
        <ConfirmButton label="Delete deposit and its entries" />
      </form>
    </>
  );
}
