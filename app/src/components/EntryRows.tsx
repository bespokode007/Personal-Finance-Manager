import Link from "next/link";
import { shortDate, type Account } from "@/lib/data";
import type { Entry } from "@/lib/entry";
import { formatINR } from "@/lib/money";

// Entry rows as seen from one account: money in is green with +, money out plain with −.
export function EntryRows({ entries, account, accounts }: { entries: Entry[]; account: string; accounts: Account[] }) {
  const name = (id: string | null) => accounts.find((a) => a.id === id)?.name ?? "Account";
  if (!entries.length) return <div className="row footnote">No entries yet.</div>;
  return entries.map((e) => {
    const incoming = e.to_account === account;
    const title = e.qardan_id ? (incoming ? "Husaini Qardan Hasana returned" : "Husaini Qardan Hasana") : e.type === "transfer" ? (incoming ? `From ${name(e.from_account)}` : `To ${name(e.to_account)}`) : e.category;
    return (
      <Link key={e.id} href={e.qardan_id ? `/qardan/${e.qardan_id}` : `/entries/${e.id}`} className="row">
        <span className="grow">
          {title}
          <span className="footnote">{[shortDate(e.date), e.note, e.is_agency && "Agency"].filter(Boolean).join(" · ")}</span>
        </span>
        <span className={incoming ? "amt chev pos" : "amt chev"}>{incoming ? "+" : "−"}{formatINR(e.amount)}</span>
      </Link>
    );
  });
}
