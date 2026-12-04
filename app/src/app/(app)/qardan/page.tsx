import Link from "next/link";
import { connection } from "next/server";
import { Back } from "@/components/Back";
import { loadAccounts, loadDeposits, shortDate } from "@/lib/data";
import { daysBetween, todayIST } from "@/lib/dates";
import { formatINR } from "@/lib/money";

export const instant = false;

export default async function Qardan() {
  await connection();
  const [deposits, accounts] = await Promise.all([loadDeposits(), loadAccounts()]);
  const today = todayIST();
  const active = deposits.filter((d) => d.status === "active");
  const returned = deposits.filter((d) => d.status === "returned").reverse();
  const next = active[0];
  const name = (id: string) => accounts.find((a) => a.id === id)?.name ?? "Account";
  const due = (d: string) => {
    const n = daysBetween(today, d);
    return n < 0 ? `${-n} ${n === -1 ? "day" : "days"} overdue` : n === 0 ? "Due today" : `${n} ${n === 1 ? "day" : "days"} left`;
  };
  const total = active.reduce((s, d) => s + d.amount, 0);

  return (
    <>
      <Back href="/accounts" label="Accounts" />
      <h1 className="large-title">Husaini Qardan Hasana</h1>

      <div className="glass card">
        {next ? (
          <>
            <div className="footnote">Next return · {shortDate(next.returns_on)}</div>
            <div className="hero" style={{ color: "var(--qardan)" }}>{due(next.returns_on)}</div>
            <div className="footnote">{formatINR(next.return_amount)} back into {name(next.from_account)}</div>
          </>
        ) : (
          <>
            <div className="footnote">No active deposits</div>
            <div className="hero">{formatINR(0)}</div>
          </>
        )}
      </div>

      <h2 className="section-label">Active · {formatINR(total)}</h2>
      <div className="glass group">
        {active.map((d) => {
          const span = Math.max(1, daysBetween(d.given_on, d.returns_on));
          const pct = Math.min(100, Math.max(0, (daysBetween(d.given_on, today) / span) * 100));
          return (
            <Link key={d.id} href={`/qardan/${d.id}`} className="row stack-row">
              <div className="split">
                <span>{formatINR(d.amount)}</span>
                <span className="amt footnote chev">{due(d.returns_on)}</span>
              </div>
              <div className="bar"><i style={{ width: `${pct}%`, background: "var(--qardan)" }} /></div>
              <div className="footnote" style={{ marginTop: 4 }}>From {name(d.from_account)} · {shortDate(d.given_on)} to {shortDate(d.returns_on)}</div>
            </Link>
          );
        })}
        <Link href="/qardan/new" className="row row-link">New deposit</Link>
      </div>

      {returned.length > 0 && (
        <>
          <h2 className="section-label">Returned</h2>
          <div className="glass group">
            {returned.map((d) => (
              <Link key={d.id} href={`/qardan/${d.id}`} className="row">
                <span className="grow">{formatINR(d.return_amount)}<span className="footnote">Due {shortDate(d.returns_on)}</span></span>
                <span className="amt chev footnote pos">Returned</span>
              </Link>
            ))}
          </div>
        </>
      )}
    </>
  );
}
