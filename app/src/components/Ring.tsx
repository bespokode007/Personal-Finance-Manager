// 92px ring; `value` is 0..1 of the circle filled.
export function Ring({ value, label }: { value: number; label: string }) {
  const r = 40, c = 2 * Math.PI * r;
  return (
    <svg width="92" height="92" viewBox="0 0 92 92" role="img" aria-label={label} style={{ flex: "none" }}>
      <circle cx="46" cy="46" r={r} fill="none" stroke="var(--track)" strokeWidth="3.2" />
      <circle cx="46" cy="46" r={r} fill="none" stroke="var(--accent)" strokeWidth="3.2" strokeLinecap="round"
        strokeDasharray={`${c * Math.min(1, Math.max(0, value))} ${c}`} transform="rotate(-90 46 46)" />
    </svg>
  );
}
