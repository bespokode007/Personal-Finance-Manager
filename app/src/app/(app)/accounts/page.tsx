import Link from "next/link";
import { accountINR, goldINR, loadAccounts, loadDeposits, loadGold, loadRates } from "@/lib/data";
import { formatINR, formatMoney } from "@/lib/money";

export const instant = false;

const tint = { bank: ["var(--tint-blue)", "B"], cash: ["var(--tint-green)", "₹"], fx: ["var(--tint-cyan)", "$"] } as const;

export default async function Accounts() {
  const [accounts, rates, gold, allDeposits] = await Promise.all([loadAccounts(), loadRates(), loadGold(), loadDeposits()]);
  const deposits = allDeposits.filter((d) => d.status === "active");
  const local = accounts.filter((a) => a.type !== "fx");
  const fx = accounts.filter((a) => a.type === "fx");
  const goldValues = gold.map((g) => goldINR(g, rates));
  const goldMissing = goldValues.some((v) => v === null);
  const goldTotal = goldValues.reduce<number>((s, v) => s + (v ?? 0), 0);
  const grams = gold.reduce((s, g) => s + g.grams, 0);

  return (
    <>
      <h1 className="large-title">Accounts</h1>

      <h2 className="section-label">Bank and cash</h2>
      <div className="glass group">
        {local.map((a) => (
          <Link key={a.id} href={`/accounts/${a.id}`} className="row">
            <span className="ic" style={{ background: tint[a.type][0] }} aria-hidden="true">{tint[a.type][1]}</span>
            <span className="grow">
              {a.name}
              <span className="footnote">{a.type === "cash" ? "Cash" : a.last4 ? `Bank •• ${a.last4}` : "Bank"}</span>
            </span>
            <span className="amt chev">{formatINR(a.balance)}</span>
          </Link>
        ))}
        <Link href="/accounts/new" className="row row-link">New account</Link>
      </div>

      {fx.length > 0 && (
        <>
          <h2 className="section-label">Foreign currency</h2>
          <div className="glass group">
            {fx.map((a) => {
              const inr = accountINR(a, rates);
              return (
                <Link key={a.id} href={`/accounts/${a.id}`} className="row">
                  <span className="ic" style={{ background: tint.fx[0] }} aria-hidden="true">{a.currency.slice(0, 1)}</span>
                  <span className="grow">
                    {a.name}
                    <span className="footnote">{formatMoney(a.balance, a.currency)}</span>
                  </span>
                  <span className={inr === null ? "amt chev warn" : "amt chev"}>{inr === null ? "No rate" : formatINR(inr)}</span>
                </Link>
              );
            })}
          </div>
        </>
      )}

      <h2 className="section-label">Gold, deposits and rates</h2>
      <div className="glass group">
        <Link href="/accounts/gold" className="row">
          <span className="ic" style={{ background: "var(--tint-amber)" }} aria-hidden="true">Au</span>
          <span className="grow">
            Gold
            <span className="footnote">{gold.length ? `${grams.toLocaleString("en-IN")} g · ${gold.length} ${gold.length === 1 ? "item" : "items"}` : "No items yet"}</span>
          </span>
          <span className={goldMissing ? "amt chev warn" : "amt chev"}>{goldMissing ? "No rate" : formatINR(goldTotal)}</span>
        </Link>
        <Link href="/qardan" className="row">
          <span className="ic" style={{ background: "var(--tint-violet)", color: "var(--qardan)" }} aria-hidden="true">Q</span>
          <span className="grow">
            Husaini Qardan Hasana
            <span className="footnote">{deposits.length ? `${deposits.length} active` : "No active deposits"}</span>
          </span>
          <span className="amt chev">{formatINR(deposits.reduce((s, d) => s + d.amount, 0))}</span>
        </Link>
        <Link href="/accounts/rates" className="row">
          <span className="ic" style={{ background: "var(--tint-violet)" }} aria-hidden="true">%</span>
          <span className="grow">Rates</span>
          <span className="amt chev footnote">Gold and currency</span>
        </Link>
      </div>
    </>
  );
}
