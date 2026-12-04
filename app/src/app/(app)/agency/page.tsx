import Link from "next/link";
import { connection } from "next/server";
import { loadEntriesSince, shortDate } from "@/lib/data";
import { monthLabel, monthStart, todayIST } from "@/lib/dates";
import { lastMonths, monthInOut } from "@/lib/home";
import { formatINR } from "@/lib/money";

export const instant = false;

const short = (m: string) => new Date(m + "T00:00:00Z").toLocaleDateString("en-IN", { month: "short", timeZone: "UTC" });

export default async function Agency() {
  await connection();
  const month = monthStart(todayIST());
  const months = lastMonths(month, 6);
  const entries = (await loadEntriesSince(months[0])).filter((e) => e.is_agency && e.type !== "transfer");
  const trend = months.map((m) => ({ m, ...monthInOut(entries, m, true) }));
  const now = trend[trend.length - 1];
  const profit = now.in - now.out;
  const top = Math.max(1, ...trend.flatMap((t) => [t.in, t.out]));

  return (
    <>
      <h1 className="large-title">Agency</h1>

      <div className="glass card">
        <div className="footnote">Profit · {monthLabel(month)}</div>
        <div className={profit < 0 ? "hero danger" : "hero"}>{profit < 0 ? "−" : ""}{formatINR(Math.abs(profit))}</div>
        <div className="footnote"><span className="pos">{formatINR(now.in)} earned</span> · {formatINR(now.out)} spent</div>
      </div>

      <h2 className="section-label">Last 6 months</h2>
      <div className="glass group" style={{ padding: "16px 16px 12px" }}>
        <div role="img" aria-label={trend.map((t) => `${short(t.m)}: earned ${formatINR(t.in)}, spent ${formatINR(t.out)}`).join("; ")}
          style={{ display: "grid", gridTemplateColumns: "repeat(6, minmax(0, 1fr))", gap: 10, alignItems: "end", height: 140 }}>
          {trend.map((t) => (
            <div key={t.m} style={{ display: "flex", gap: 3, alignItems: "end", justifyContent: "center", height: "100%" }}>
              <i style={{ width: "40%", height: `${(t.in / top) * 100}%`, minHeight: t.in ? 3 : 0, background: "var(--positive)", borderRadius: 4 }} />
              <i style={{ width: "40%", height: `${(t.out / top) * 100}%`, minHeight: t.out ? 3 : 0, background: "var(--mut)", borderRadius: 4, opacity: 0.6 }} />
            </div>
          ))}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(6, minmax(0, 1fr))", gap: 10, marginTop: 6 }} aria-hidden="true">
          {trend.map((t) => <span key={t.m} className="footnote" style={{ textAlign: "center" }}>{short(t.m)}</span>)}
        </div>
        <p className="footnote" style={{ margin: "10px 0 0" }}>
          <span style={{ color: "var(--positive)" }}>■</span> Earned &nbsp; <span style={{ color: "var(--mut)" }}>■</span> Spent
        </p>
      </div>

      <h2 className="section-label">Entries</h2>
      <div className="glass group">
        {entries.slice(0, 50).map((e) => (
          <Link key={e.id} href={`/entries/${e.id}`} className="row">
            <span className="grow">{e.note || e.category}<span className="footnote">{shortDate(e.date)} · {e.category}</span></span>
            <span className={e.type === "income" ? "amt chev pos" : "amt chev"}>{e.type === "income" ? "+" : "−"}{formatINR(e.amount)}</span>
          </Link>
        ))}
        {!entries.length && <div className="row footnote">No agency entries yet. Tick Agency when you add one.</div>}
      </div>
      <p className="footnote" style={{ margin: "6px 16px 0" }}>Kept out of the household budget; still counted in net worth.</p>
    </>
  );
}
