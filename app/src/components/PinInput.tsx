"use client";
import { useState } from "react";
import s from "@/app/login/login.module.css";

// Six boxes over one real input; submits itself on the sixth digit.
export function PinInput({ error, locked }: { error: boolean; locked: boolean }) {
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <label className={error && !pin ? `${s.pin} ${s.shake}` : s.pin}>
      <span className="sr-only">6-digit PIN</span>
      <input
        name="pin"
        inputMode="numeric"
        autoComplete="current-password"
        autoFocus={!locked}
        maxLength={6}
        pattern="\d{6}"
        required
        value={pin}
        disabled={busy || locked}
        onChange={(e) => {
          const v = e.target.value.replace(/\D/g, "").slice(0, 6);
          setPin(v);
          if (v.length === 6) {
            const form = e.target.form;
            // Submit after React has put the 6th digit into the field.
            requestAnimationFrame(() => {
              form?.requestSubmit();
              setBusy(true);
            });
          }
        }}
      />
      {Array.from({ length: 6 }, (_, i) => (
        <span key={i} className={i < pin.length ? `${s.box} ${s.filled}` : i === pin.length ? `${s.box} ${s.next}` : s.box} aria-hidden="true" />
      ))}
    </label>
  );
}
