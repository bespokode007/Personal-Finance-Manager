"use client";
import { useEffect, useRef } from "react";
import s from "./AddSheet.module.css";

// Shell only; the entry form arrives in Phase 2.
export function AddSheet({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => ref.current?.showModal(), []);
  return (
    <dialog ref={ref} className={s.sheet} onClose={onClose} aria-labelledby="add-title">
      <header className={s.head}>
        <button className={s.link} onClick={() => ref.current?.close()}>Cancel</button>
        <h2 id="add-title" className={s.title}>Add entry</h2>
        <button className={`${s.link} ${s.save}`} disabled>Save</button>
      </header>
      <p className="footnote" style={{ textAlign: "center", marginTop: 40 }}>Entry form comes in Phase 2.</p>
    </dialog>
  );
}
