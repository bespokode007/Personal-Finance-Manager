"use client";
import { useEffect, useRef, useState } from "react";
import { entryAccounts } from "@/lib/actions";
import { EntryForm, type AccountOption } from "./EntryForm";
import s from "./AddSheet.module.css";

export function AddSheet({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [accounts, setAccounts] = useState<AccountOption[] | null>(null);
  useEffect(() => {
    ref.current?.showModal();
    entryAccounts().then(setAccounts, () => setAccounts([]));
  }, []);
  return (
    <dialog ref={ref} className={s.sheet} onClose={onClose} aria-labelledby="add-title">
      <header className={s.head}>
        <button type="button" className={s.link} onClick={() => ref.current?.close()}>Cancel</button>
        <h2 id="add-title" className={s.title}>Add entry</h2>
        <button type="submit" form="add-entry" className={`${s.link} ${s.save}`} disabled={!accounts?.length}>Save</button>
      </header>
      {accounts ? <EntryForm accounts={accounts} formId="add-entry" onDone={() => ref.current?.close()} /> : <p className="footnote" style={{ textAlign: "center" }}>Loading…</p>}
    </dialog>
  );
}
