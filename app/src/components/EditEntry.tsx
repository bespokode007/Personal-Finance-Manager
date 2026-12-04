"use client";
import { useRouter } from "next/navigation";
import type { Entry } from "@/lib/entry";
import { EntryForm, type AccountOption } from "./EntryForm";

export function EditEntry({ accounts, entry }: { accounts: AccountOption[]; entry: Entry }) {
  const router = useRouter();
  return (
    <>
      <EntryForm accounts={accounts} entry={entry} formId="edit-entry" onDone={() => router.back()} />
      <button type="submit" form="edit-entry" className="btn-primary" style={{ marginTop: 16 }}>Save entry</button>
    </>
  );
}
