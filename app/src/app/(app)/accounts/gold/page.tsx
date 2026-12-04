import Link from "next/link";
import { Back } from "@/components/Back";
import { SyncRates } from "@/components/SyncRates";
import { goldINR, loadGold, loadRates, shortDate, lastSynced } from "@/lib/data";
import { formatINR } from "@/lib/money";

export const instant = false;

export default async function Gold() {
  const [gold, rates] = await Promise.all([loadGold(), loadRates()]);
  const values = gold.map((g) => goldINR(g, rates));
  const total = values.reduce<number>((s, v) => s + (v ?? 0), 0);
  const missing = values.some((v) => v === null);
  const grams = gold.reduce((s, g) => s + g.grams, 0);
  // Gain only over items with a known price and a current value.
  const priced = gold.map((g, i) => [g.paid, values[i]] as const).filter(([p, v]) => p != null && v != null);
  const gain = priced.reduce((s, [p, v]) => s + (v as number) - (p as number), 0);

  return (
    <>
      <Back href="/accounts" label="Accounts" />
      <h1 className="large-title">Gold</h1>

      <div className="glass card">
        <div className="footnote">Value today</div>
        <div className="hero">{formatINR(total)}</div>
        <div className="footnote">
          {grams.toLocaleString("en-IN")} g
          {priced.length > 0 && <> · <span className={gain >= 0 ? "pos" : "warn"}>{gain >= 0 ? "+" : "−"}{formatINR(Math.abs(gain))}</span> on price paid</>}
        </div>
        {missing && <p className="footnote warn" style={{ marginBottom: 0 }}>Some items have no rate yet. Add one under Rates.</p>}
      </div>

      <SyncRates last={lastSynced(rates)} />
      <h2 className="section-label">Rate per gram</h2>
      <div className="glass group">
        {(["GOLD22", "GOLD24"] as const).map((code) => {
          const r = rates.get(code);
          return (
            <Link key={code} href="/accounts/rates" className="row">
              <span className="grow">
                {code === "GOLD22" ? "22K" : "24K"}
                <span className="footnote">{r ? `${r.is_manual ? "Set by hand" : "Synced"} ${shortDate(r.synced_at)}` : "Not set"}</span>
              </span>
              <span className={r ? "amt chev" : "amt chev warn"}>{r ? formatINR(Math.round(r.inr_value * 100)) : "Add rate"}</span>
            </Link>
          );
        })}
      </div>

      <h2 className="section-label">Holdings</h2>
      <div className="glass group">
        {gold.map((g, i) => (
          <Link key={g.id} href={`/accounts/gold/${g.id}`} className="row">
            <span className="ic" style={{ background: "var(--tint-amber)" }} aria-hidden="true">{g.purity.slice(0, 2)}</span>
            <span className="grow">
              {g.name}
              <span className="footnote">{g.grams.toLocaleString("en-IN")} g · {g.purity}{g.bought_on ? ` · ${shortDate(g.bought_on)}` : ""}</span>
            </span>
            <span className="amt chev">{values[i] === null ? "—" : formatINR(values[i])}</span>
          </Link>
        ))}
        <Link href="/accounts/gold/new" className="row row-link">Add item</Link>
      </div>
    </>
  );
}
