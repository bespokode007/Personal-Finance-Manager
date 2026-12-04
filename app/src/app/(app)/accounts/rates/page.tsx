import { redirect } from "next/navigation";
import { Back } from "@/components/Back";
import { SyncRates } from "@/components/SyncRates";
import { loadAccounts, loadRates, shortDate, lastSynced } from "@/lib/data";
import { supabase } from "@/lib/supabase";

export const instant = false;

const label = (code: string) => (code === "GOLD22" ? "Gold 22K, per gram" : code === "GOLD24" ? "Gold 24K, per gram" : `1 ${code}`);

async function save(form: FormData) {
  "use server";
  const current = await loadRates();
  const rows = [];
  for (const [key, value] of form.entries()) {
    const code = key.replace(/^r_/, "");
    const text = String(value).replace(/[,₹\s]/g, "");
    if (!key.startsWith("r_") || !text) continue; // blank keeps the current rate
    const n = Number(text);
    if (!/^(GOLD22|GOLD24|[A-Z]{3})$/.test(code) || !(n > 0 && n < 1e9)) redirect("/accounts/rates?e=1");
    if (current.get(code)?.inr_value === n) continue; // unchanged keeps its synced time
    rows.push({ code, inr_value: n, synced_at: new Date().toISOString(), is_manual: true });
  }
  if (rows.length) {
    const { error } = await (await supabase()).from("rates").upsert(rows);
    if (error) throw error;
  }
  redirect("/accounts");
}

export default async function Rates({ searchParams }: PageProps<"/accounts/rates">) {
  const [accounts, rates, { e }] = await Promise.all([loadAccounts(), loadRates(), searchParams]);
  const codes = ["GOLD22", "GOLD24", ...new Set(accounts.filter((a) => a.type === "fx").map((a) => a.currency))];
  return (
    <>
      <Back href="/accounts" label="Accounts" />
      <h1 className="large-title">Rates</h1>
      <p className="footnote" style={{ margin: "-8px 4px 16px" }}>Sync fetches today&apos;s prices. Gold is the international price; Indian shop prices run higher, so set it by hand if you want those. In rupees.</p>
      <SyncRates last={lastSynced(rates)} />
      <form action={save} className="form">
        {codes.map((code) => {
          const r = rates.get(code);
          return (
            <label key={code} className="field">
              <span>{label(code)}{r ? ` · ${r.is_manual ? "set by hand" : "synced"} ${shortDate(r.synced_at)}` : ""}</span>
              <input name={`r_${code}`} inputMode="decimal" defaultValue={r?.inr_value} placeholder={r ? undefined : "Not set"} className="input" />
            </label>
          );
        })}
        {e && <p role="alert" className="error">Rates must be positive numbers.</p>}
        <button className="btn-primary">Save rates</button>
      </form>
    </>
  );
}
