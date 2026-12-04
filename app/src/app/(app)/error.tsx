"use client";

// Shown when a screen can't load, usually a dropped connection.
export default function ScreenError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="glass card" role="alert">
      <div style={{ fontWeight: 600, marginBottom: 6 }}>This screen didn&apos;t load</div>
      <p className="footnote" style={{ marginTop: 0 }}>Check your connection, then try again. Nothing you saved was lost.</p>
      <button className="btn-primary" onClick={reset}>Try again</button>
    </div>
  );
}
