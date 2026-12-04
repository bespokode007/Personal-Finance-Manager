import { connection } from "next/server";
import { redirect } from "next/navigation";
import { Back } from "@/components/Back";
import { ENVELOPES } from "@/lib/budget";
import { loadBudgets } from "@/lib/data";
import { monthLabel, monthStart, todayIST } from "@/lib/dates";
import { amountInput, parseAmount } from "@/lib/money";
import { supabase } from "@/lib/supabase";

export const instant = false;

async function save(form: FormData) {
  "use server";
  const month = monthStart(todayIST());
  const rows = [];
  for (const category of ENVELOPES) {
    const text = String(form.get(category) ?? "").trim();
    const limit = text ? parseAmount(text) : 0;
    if (limit === null) redirect("/budgets/edit?e=1");
    rows.push({ month, category, limit_amount: limit });
  }
  const { error } = await (await supabase()).from("budgets").upsert(rows, { onConflict: "month,category" });
  if (error) throw error;
  redirect("/budgets");
}

export default async function EditBudgets({ searchParams }: PageProps<"/budgets/edit">) {
  await connection(); // "today" must be worked out per visit
  const today = todayIST();
  const [{ e }, budgets] = await Promise.all([searchParams, loadBudgets(monthStart(today))]);
  const limits = new Map(budgets.rows.map((b) => [b.category, b.limit_amount]));
  return (
    <>
      <Back href="/budgets" label="Budgets" />
      <h1 className="large-title">Monthly budgets</h1>
      <p className="footnote" style={{ margin: "-8px 4px 16px" }}>For {monthLabel(today)}. Each month keeps these until you change them.</p>
      <form action={save} className="form">
        {ENVELOPES.map((c) => (
          <label key={c} className="field">
            <span>{c}</span>
            <input name={c} inputMode="decimal" defaultValue={limits.has(c) ? amountInput(limits.get(c)!) : ""} placeholder="0" className="input" />
          </label>
        ))}
        {e && <p role="alert" className="error">Amounts must be plain numbers, like 15000.</p>}
        <button className="btn-primary">Save budgets</button>
      </form>
    </>
  );
}
