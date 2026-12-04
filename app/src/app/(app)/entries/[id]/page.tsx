import { notFound, redirect } from "next/navigation";
import { EditEntry } from "@/components/EditEntry";
import { loadAccounts, loadEntry } from "@/lib/data";

export const instant = false;

export default async function EntryPage({ params }: PageProps<"/entries/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [entry, accounts] = await Promise.all([loadEntry(id), loadAccounts()]);
  if (!entry) notFound();
  if (entry.qardan_id) redirect(`/qardan/${entry.qardan_id}`); // deposit entries are edited with their deposit
  return (
    <>
      <h1 className="large-title">Edit entry</h1>
      <EditEntry entry={entry} accounts={accounts.filter((a) => a.type !== "fx").map(({ id, name }) => ({ id, name }))} />
    </>
  );
}
