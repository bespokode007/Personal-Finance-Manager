"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { syncRates } from "@/lib/actions";

export function SyncRates({ last }: { last: string | null }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10, margin: "0 0 16px" }}>
      <button
        type="button"
        disabled={busy}
        className="glass"
        style={{ display: "inline-flex", alignItems: "center", gap: 6, minHeight: 44, padding: "0 16px", borderRadius: 999, color: "var(--accent)", fontSize: 15, fontWeight: 600, cursor: "pointer" }}
        onClick={async () => {
          setBusy(true);
          setError("");
          const msg = await syncRates();
          setBusy(false);
          if (msg) setError(msg);
          else router.refresh();
        }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" style={busy ? { animation: "spin 0.8s linear infinite" } : undefined}>
          <path d="M20 12a8 8 0 1 1-2.34-5.66M20 4v5h-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {busy ? "Syncing…" : "Sync rates"}
      </button>
      <span className="footnote">{last ? `Last synced ${last}` : "Not synced yet"}</span>
      {error && <p role="alert" className="error" style={{ width: "100%" }}>{error}</p>}
    </div>
  );
}
