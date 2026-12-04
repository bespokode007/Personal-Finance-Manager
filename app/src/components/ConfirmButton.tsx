"use client";
import { useState } from "react";

// A destructive submit button that needs a second tap.
export function ConfirmButton({ label }: { label: string }) {
  const [armed, setArmed] = useState(false);
  return (
    <button
      className="head-btn"
      style={{ color: "var(--danger-text)", width: "100%" }}
      onClick={(e) => {
        if (!armed) {
          e.preventDefault();
          setArmed(true);
        }
      }}
    >
      {armed ? "Tap again to confirm" : label}
    </button>
  );
}
