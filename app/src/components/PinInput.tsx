"use client";
import { useEffect, useRef, useState } from "react";
import { haptic } from "@/lib/haptics";
import s from "@/app/login/login.module.css";

const KEYS = [["1", ""], ["2", "ABC"], ["3", "DEF"], ["4", "GHI"], ["5", "JKL"], ["6", "MNO"], ["7", "PQRS"], ["8", "TUV"], ["9", "WXYZ"]];

// Six dots over one real input, plus an on-screen keypad. Submits itself on the sixth digit.
export function PinInput({ error, locked, children }: { error: boolean; locked: boolean; children?: React.ReactNode }) {
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const off = busy || locked;

  // A wrong PIN comes back as a fresh page with error set: buzz once, and forget any pending unlock.
  useEffect(() => {
    try { sessionStorage.removeItem("om.unlock"); } catch {}
    if (error) haptic("error");
  }, [error]);

  function set(v: string) {
    v = v.replace(/\D/g, "").slice(0, 6);
    setPin(v);
    if (v.length === 6) {
      const form = input.current?.form;
      // Submit after React has put the 6th digit into the field.
      try { sessionStorage.setItem("om.unlock", "1"); } catch {}
      requestAnimationFrame(() => {
        form?.requestSubmit();
        setBusy(true);
      });
    }
  }

  return (
    <>
      <label className={[s.pin, error && !pin && s.shake, busy && s.checking].filter(Boolean).join(" ")}>
        <span className="sr-only">6-digit PIN</span>
        <input
          ref={input}
          name="pin"
          inputMode="none"
          autoComplete="current-password"
          maxLength={6}
          pattern="\d{6}"
          required
          value={pin}
          disabled={off}
          onChange={(e) => set(e.target.value)}
        />
        {Array.from({ length: 6 }, (_, i) => (
          <span key={i} className={i < pin.length ? `${s.dot} ${s.filled}` : s.dot} aria-hidden="true" />
        ))}
      </label>
      {children}
      <div className={s.pad}>
        {KEYS.map(([d, letters]) => (
          <button key={d} type="button" className={s.key} disabled={off} onClick={() => { haptic(); set(pin + d); }}>
            {d}
            <small aria-hidden="true">{letters}</small>
          </button>
        ))}
        <span />
        <button type="button" className={s.key} disabled={off} onClick={() => { haptic(); set(pin + "0"); }}>0</button>
        <button type="button" className={`${s.key} ${s.text}`} disabled={off || !pin} onClick={() => { haptic(); setPin(pin.slice(0, -1)); }}>Delete</button>
      </div>
    </>
  );
}
