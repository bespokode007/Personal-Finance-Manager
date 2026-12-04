import Link from "next/link";
import { connection } from "next/server";
import { Back } from "@/components/Back";
import { loadAccounts, searchEntries } from "@/lib/data";
import { dayLabel, todayIST } from "@/lib/dates";
import { formatINR } from "@/lib/money";

export const instant = false;

const filters = [["all", "All"], ["household", "Household"], ["agency", "Agency"]] as const;

export default async function Activity({ searchParams }: PageProps<"/activity">) {
  await connection();
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : "";
  const show = filters.some(([f]) => f === sp.show) ? (sp.show as "all" | "household" | "agency") : "all";
  const [entries, accounts] = await Promise.all([searchEntries(q, show), loadAccounts()]);
  const today = todayIST();
  const name = (id: string | null) => accounts.find((a) => a.id === id)?.name ?? "Account";
  const days = new Map<string, typeof entries>();
  for (const e of entries) days.set(e.date, [...(days.get(e.date) ?? []), e]);
  const link = (f: string) => `/activity?${new URLSearchParams({ ...(q && { q }), ...(f !== "all" && { show: f }) })}`;

  return (
    <>
      <Back href="/" label="Home" />
      <h1 className="large-title">Activity</h1>
      <form action="/activity" role="search" style={{ marginBottom: 12 }}>
        {show !== "all" && <input type="hidden" name="show" value={show} />}
        <label className="sr-only" htmlFor="q">Search entries</label>
        <input id="q" name="q" type="search" defaultValue={q} placeholder="Search notes, categories, amounts" className="input" enterKeyHint="search" />
      </form>
      <nav className="glass seg" aria-label="Show" style={{ marginBottom: 8 }}>
        {filters.map(([f, label]) => (
          <Link key={f} href={link(f)} aria-current={show === f ? "true" : undefined} className={show === f ? "seg-on" : undefined}
            style={{ flex: 1, minHeight: 38, display: "grid", placeItems: "center", borderRadius: 999, fontSize: 15, color: "var(--ink)" }}>
            {label}
          </Link>
        ))}
      </nav>

      {[...days].map(([date, list]) => (
        <section key={date}>
          <h2 className="section-label">{dayLabel(date, today)}</h2>
          <div className="glass group">
            {list.map((e) => {
              const title = e.qardan_id ? (e.to_account ? "Husaini Qardan Hasana returned" : "Husaini Qardan Hasana")
                : e.type === "transfer" ? `${name(e.from_account)} → ${name(e.to_account)}` : e.category;
              const sub = e.type === "transfer" ? e.note : [e.type === "income" ? `Into ${name(e.to_account)}` : `From ${name(e.from_account)}`, e.note].filter(Boolean).join(" · ");
              return (
                <Link key={e.id} href={e.qardan_id ? `/qardan/${e.qardan_id}` : `/entries/${e.id}`} className="row">
                  <span className="grow">
                    {title}
                    <span className="footnote">{[sub, e.is_agency && "Agency"].filter(Boolean).join(" · ") || "\u00a0"}</span>
                  </span>
                  <span className={e.type === "income" ? "amt chev pos" : "amt chev"}>
                    {e.type === "income" ? "+" : e.type === "expense" ? "−" : ""}{formatINR(e.amount)}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      ))}
      <a href="/export" download className="row row-link" style={{ justifyContent: "center", marginTop: 8 }}>Export all entries (CSV)</a>
      {!entries.length && <p className="footnote" style={{ textAlign: "center", marginTop: 24 }}>{q ? `Nothing matches “${q}”.` : "No entries yet. Tap + to add one."}</p>}
    </>
  );
}
