import { connection } from "next/server";
import { redirect } from "next/navigation";
import { Back } from "@/components/Back";
import { DepositForm, readDeposit } from "@/components/DepositForm";
import { loadAccounts } from "@/lib/data";
import { todayIST } from "@/lib/dates";
import { supabase } from "@/lib/supabase";

export const instant = false;

async function create(form: FormData) {
  "use server";
  const d = readDeposit(form);
  if (!d) redirect("/qardan/new?e=1");
  const db = await supabase();
  const { data, error } = await db.from("qardan_deposits").insert(d).select("id").single();
  if (error) throw error;
  // Giving the deposit moves the money out of its bank account.
  const tx = await db.from("transactions").insert({
    type: "transfer", amount: d.amount, from_account: d.from_account, to_account: null, qardan_id: data.id, date: d.given_on, note: "Husaini Qardan Hasana",
  });
  if (tx.error) {
    await db.from("qardan_deposits").delete().eq("id", data.id); // don't leave a deposit without its money movement
    throw tx.error;
  }
  redirect("/qardan");
}

export default async function NewDeposit({ searchParams }: PageProps<"/qardan/new">) {
  await connection();
  const [{ e }, accounts] = await Promise.all([searchParams, loadAccounts()]);
  return (
    <>
      <Back href="/qardan" label="Qardan Hasana" />
      <h1 className="large-title">New deposit</h1>
      <DepositForm action={create} accounts={accounts.filter((a) => a.type === "bank")} today={todayIST()} error={!!e} />
    </>
  );
}
