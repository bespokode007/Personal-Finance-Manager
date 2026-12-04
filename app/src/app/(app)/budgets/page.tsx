import { connection } from "next/server";
import Link from "next/link";
import { Ring } from "@/components/Ring";
import { ENVELOPES, envelopeStatus, spentByCategory } from "@/lib/budget";
import { loadBudgets, loadEntriesSince, loadSubscriptions, shortDate } from "@/lib/data";
import { monthLabel, monthProgress, monthStart, nextRenewal, todayIST } from "@/lib/dates";
import { formatINR } from "@/lib/money";

export const instant = false;

export default async function Budgets() {
  await connection(); // "today" must be worked out per visit
  const today = todayIST();
  const month = monthStart(today);
  const [budgets, entries, subs] = await Promise.all([loadBudgets(month), loadEntriesSince(month), loadSubscriptions()]);
  const limits = new Map(budgets.rows.map((b) => [b.category, b.limit_amount]));
  const spent = spentByCategory(entries, month);
  const totalLimit = ENVELOPES.reduce((s, c) => s + (limits.get(c) ?? 0), 0);
  const totalSpent = [...spent.values()].reduce((a, b) => a + b, 0);
  const { gone, daysLeft } = monthProgress(today);
  const upcoming = subs.map((s) => ({ ...s, next: nextRenewal(s.renews_on, s.cycle, today) })).sort((a, b) => a.next.localeCompare(b.next));

  return (
    <>
      <div className="head">
        <h1 className="large-title">Budgets</h1>
        <Link href="/budgets/edit" className="head-btn" style={{ display: "inline-flex", alignItems: "center" }}>Edit</Link>
      </div>

      <div className="glass card ring-card">
        <Ring value={gone} label={`${Math.round(gone * 100)}% of the month gone`} />
        <div>
          <div className="footnote">{monthLabel(month)} · {daysLeft} {daysLeft === 1 ? "day" : "days"} left</div>
          <div style={{ fontSize: 28, fontWeight: 600, letterSpacing: -0.5 }}>{totalLimit ? formatINR(Math.max(0, totalLimit - totalSpent)) : "—"}</div>
          <div className="footnote">{totalLimit ? `left of ${formatINR(totalLimit)}` : "Set your monthly budgets with Edit"}</div>
        </div>
      </div>

      <h2 className="section-label">Envelopes</h2>
      <div className="glass group">
        {ENVELOPES.map((c) => {
          const st = envelopeStatus(spent.get(c) ?? 0, limits.get(c) ?? 0);
          return (
            <div key={c} className="row stack-row">
              <div className="split">
                <span>{c}</span>
                <span className={`amt footnote ${st.level === "over" ? "danger" : st.level === "warn" ? "warn" : ""}`}>{st.text}</span>
              </div>
              <div className="bar"><i className={st.level === "ok" ? "" : st.level} style={{ width: `${st.pct}%` }} /></div>
              <div className="footnote" style={{ marginTop: 4 }}>{formatINR(spent.get(c) ?? 0)} of {formatINR(limits.get(c) ?? 0)}</div>
            </div>
          );
        })}
      </div>
      <p className="footnote" style={{ margin: "6px 16px 0" }}>Agency spending is kept out of these.</p>

      <h2 className="section-label">Subscriptions</h2>
      <div className="glass group">
        {upcoming.map((s) => (
          <Link key={s.id} href={`/budgets/subscriptions/${s.id}`} className="row">
            <span className="grow">
              {s.name}
              <span className="footnote">Renews {shortDate(s.next)} · {s.cycle}</span>
            </span>
            <span className="amt chev">{formatINR(s.amount)}</span>
          </Link>
        ))}
        <Link href="/budgets/subscriptions/new" className="row row-link">New subscription</Link>
      </div>
    </>
  );
}
