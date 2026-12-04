// Calendar dates as "YYYY-MM-DD" strings in India time, so "today" matches the phone in your hand.

export function todayIST(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(now);
}

const parts = (d: string) => d.split("-").map(Number) as [number, number, number];
const fmt = (y: number, m: number, day: number) => `${y}-${String(m).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
const daysIn = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate();

export const monthStart = (d: string) => d.slice(0, 8) + "01";

// Same day n months later, clamped to the month's last day (31 Jan + 1 month = 28/29 Feb).
export function addMonths(d: string, n: number) {
  const [y, m, day] = parts(d);
  const total = y * 12 + (m - 1) + n;
  const ny = Math.floor(total / 12), nm = (total % 12) + 1;
  return fmt(ny, nm, Math.min(day, daysIn(ny, nm)));
}

export function daysBetween(from: string, to: string) {
  const [a, b] = [from, to].map((d) => Date.UTC(...(parts(d).map((v, i) => (i === 1 ? v - 1 : v)) as [number, number, number])));
  return Math.round((b - a) / 86400000);
}

// Next renewal on or after today, stepping from the stored date by whole cycles.
export function nextRenewal(renewsOn: string, cycle: "monthly" | "yearly", today: string) {
  const step = cycle === "yearly" ? 12 : 1;
  let i = 0, d = renewsOn;
  while (d < today) d = addMonths(renewsOn, (++i) * step);
  return d;
}

// Month progress for the budget ring: share of the month already gone, and days left including today.
export function monthProgress(today: string) {
  const [y, m, day] = parts(today);
  const total = daysIn(y, m);
  return { gone: (day - 1) / total, daysLeft: total - day + 1 };
}

export const monthLabel = (d: string) =>
  new Date(d.slice(0, 7) + "-01T00:00:00Z").toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "UTC" });

export const dayLabel = (d: string, today: string) => {
  const diff = daysBetween(d, today);
  if (diff === 0) return "Today";
  if (diff === 1) return "Yesterday";
  return new Date(d + "T00:00:00Z").toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
};
