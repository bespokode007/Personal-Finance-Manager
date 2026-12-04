import Link from "next/link";
import { connection } from "next/server";
import { accountINR, goldINR, loadAccounts, loadDeposits, loadEntriesSince, loadGold, loadRates, loadSubscriptions, shortDate } from "@/lib/data";
import { lock } from "@/lib/actions";
import { monthStart, todayIST } from "@/lib/dates";
import { monthInOut, upcoming } from "@/lib/home";
import { formatINR } from "@/lib/money";

export const instant = false;

export default async function Home() {
  await connection();
  const today = todayIST();
  const month = monthStart(today);
  const [accounts, rates, gold, deposits, entries, subs] = await Promise.all([
    loadAccounts(), loadRates(), loadGold(), loadDeposits(), loadEntriesSince(month), loadSubscriptions(),
  ]);

  const values = accounts.map((a) => accountINR(a, rates));
  const goldValues = gold.map((g) => goldINR(g, rates));
  const active = deposits.filter((d) => d.status === "active");
  const missingRate = [...values, ...goldValues].some((v) => v === null);
  const sum = (xs: (number | null)[]) => xs.reduce<number>((s, v) => s + (v ?? 0), 0);
  const goldTotal = sum(goldValues);
  const qardanTotal = active.reduce((s, d) => s + d.amount, 0);
  const netWorth = sum(values) + goldTotal + qardanTotal;
  const io = monthInOut(entries, month);
  const coming = upcoming(subs, deposits, today);

  const summary = [
    ...accounts.map((a, i) => ({ href: `/accounts/${a.id}`, name: a.name, value: values[i] })),
    ...(gold.length ? [{ href: "/accounts/gold", name: "Gold", value: goldTotal }] : []),
    ...(active.length ? [{ href: "/qardan", name: "Husaini Qardan Hasana", value: qardanTotal }] : []),
  ];

  return (
    <>
      <div className="head">
        <h1 className="large-title">Home</h1>
        <form action={lock}>
          <button className="head-btn">Lock</button>
        </form>
      </div>

      <div className="glass card">
        <div className="footnote">Net worth</div>
        <div className="hero">{formatINR(netWorth)}</div>
        <div className="footnote">
          This month <span className="pos">+{formatINR(io.in)} in</span> · −{formatINR(io.out)} out
        </div>
        {missingRate && <p className="footnote warn" style={{ marginBottom: 0 }}>Some gold or currency has no rate yet, so it isn&apos;t counted.</p>}
      </div>

      {coming.length > 0 && (
        <>
          <h2 className="section-label">Coming up</h2>
          <div className="glass group">
            {coming.map((c) => (
              <Link key={c.kind + c.id} href={c.kind === "qardan" ? `/qardan/${c.id}` : `/budgets/subscriptions/${c.id}`} className="row">
                <span className="ic" style={{ background: c.kind === "qardan" ? "var(--tint-violet)" : "var(--tint-blue)", color: c.kind === "qardan" ? "var(--qardan)" : undefined }} aria-hidden="true">
                  {c.kind === "qardan" ? "Q" : "↻"}
                </span>
                <span className="grow">
                  {c.title}
                  <span className={c.soon ? "footnote warn" : "footnote"}>
                    {c.days < 0 ? `${-c.days} ${c.days === -1 ? "day" : "days"} overdue` : c.days === 0 ? "Today" : c.days === 1 ? "Tomorrow" : `${shortDate(c.date)} · in ${c.days} days`}
                  </span>
                </span>
                <span className="amt chev">{formatINR(c.amount)}</span>
              </Link>
            ))}
          </div>
        </>
      )}

      <h2 className="section-label">Accounts</h2>
      <div className="glass group">
        {summary.map((s) => (
          <Link key={s.href} href={s.href} className="row">
            <span className="grow">{s.name}</span>
            <span className={s.value === null ? "amt chev warn" : "amt chev"}>{s.value === null ? "No rate" : formatINR(s.value)}</span>
          </Link>
        ))}
        {!summary.length && <Link href="/accounts/new" className="row row-link">Add your first account</Link>}
      </div>

      <Link href="/activity" className="row row-link" style={{ justifyContent: "center", marginTop: 8 }}>See all activity</Link>
    </>
  );
}
