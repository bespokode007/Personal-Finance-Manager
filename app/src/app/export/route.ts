import { loadAccounts } from "@/lib/data";
import { toCSV } from "@/lib/csv";
import { todayIST } from "@/lib/dates";
import { supabase } from "@/lib/supabase";

// Every entry as a spreadsheet, for backups. The proxy already requires the PIN for this address.
export async function GET() {
  const [accounts, res] = await Promise.all([
    loadAccounts(),
    (await supabase()).from("transactions").select("*").order("date").order("created_at"),
  ]);
  if (res.error) return new Response("Export failed. Try again.", { status: 500 });
  const name = (id: string | null) => (id ? accounts.find((a) => a.id === id)?.name ?? id : "");
  const rows = res.data.map((e) => [
    e.date, e.type, (Number(e.amount) / 100).toFixed(2), name(e.from_account), name(e.to_account),
    e.qardan_id ? "Husaini Qardan Hasana" : e.category, e.note, e.is_agency ? "yes" : "no",
  ]);
  const csv = toCSV([["Date", "Type", "Amount (INR)", "From", "To", "Category", "Note", "Agency"], ...rows]);
  return new Response("\uFEFF" + csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="our-money-${todayIST()}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
