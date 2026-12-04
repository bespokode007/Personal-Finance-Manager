"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { haptic } from "@/lib/haptics";
import { AddSheet } from "./AddSheet";
import s from "./TabBar.module.css";

// Outline icons; the active tab fills its shape.
const tabs = [
  { href: "/", label: "Home", d: "M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z" },
  { href: "/accounts", label: "Accounts", d: "M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 10h18" },
  { href: "/budgets", label: "Budgets", d: "M12 3a9 9 0 1 0 9 9h-9z M15 3.5A9 9 0 0 1 20.5 9H15z" },
  { href: "/agency", label: "Agency", d: "M4 8h16v11H4zM9 8V5h6v3" },
];

export function TabBar() {
  const path = usePathname();
  const [adding, setAdding] = useState(false);
  const active = tabs.findIndex((t) => (t.href === "/" ? path === "/" : path.startsWith(t.href)));
  return (
    <>
      <div className={s.fade} aria-hidden="true" />
      <nav className={s.wrap} aria-label="Main">
        <div className={`glass glass-clear ${s.bar}`}>
          {active >= 0 && <span className={s.pill} style={{ "--i": active } as React.CSSProperties} aria-hidden="true" />}
          {tabs.map((t) => {
            const on = t.href === "/" ? path === "/" : path.startsWith(t.href);
            return (
              <Link key={t.href} href={t.href} className={on ? `${s.tab} ${s.on}` : s.tab} aria-current={on ? "page" : undefined} onClick={() => !on && haptic()}>
                <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
                  <path d={t.d} fill={on ? "currentColor" : "none"} fillOpacity={on ? 0.18 : 0} stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
                </svg>
                {t.label}
              </Link>
            );
          })}
        </div>
        <button className={s.add} aria-label="Add entry" onClick={() => { haptic(); setAdding(true); }}>
          <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="var(--on-accent)" strokeWidth="2.4" strokeLinecap="round" /></svg>
        </button>
      </nav>
      {adding && <AddSheet onClose={() => setAdding(false)} />}
    </>
  );
}
