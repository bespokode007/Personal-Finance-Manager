import { redirect } from "next/navigation";
import { PinInput } from "@/components/PinInput";
import { supabase } from "@/lib/supabase";
import s from "./login.module.css";

// Reads search params on every request.
export const instant = false;

// One hidden household account; the PIN is its Supabase password, so row-level security
// and Supabase's limit on repeated wrong guesses still protect the data.
const email = (process.env.HOUSEHOLD ?? "").split(",")[0]?.split(":").pop()?.trim();

async function unlock(form: FormData) {
  "use server";
  const pin = String(form.get("pin") ?? "");
  if (!email || !/^\d{6}$/.test(pin)) redirect("/login?e=1");
  const { error } = await (await supabase()).auth.signInWithPassword({ email, password: pin });
  if (error) console.error("unlock failed:", error.status, error.code, error.message);
  redirect(!error ? "/" : error.status === 429 ? "/login?e=wait" : "/login?e=1");
}

// Bills: left position %, fall seconds, delay seconds, size scale, sway direction.
const bills = [
  [4, 11, -2, 1, 1], [14, 14, -9, 0.8, -1], [24, 9.5, -5, 1.15, 1], [33, 13, -12, 0.9, -1],
  [44, 10.5, -1, 1.05, 1], [53, 15, -7, 0.75, -1], [62, 12, -3.5, 1.2, 1], [71, 9, -10, 0.85, -1],
  [80, 13.5, -6, 1, 1], [89, 11.5, -13, 0.9, -1], [95, 16, -4, 0.7, 1], [9, 12.5, -15, 1.1, -1],
  [38, 17, -8.5, 0.65, 1], [67, 14.5, -16, 0.95, -1],
];

const Bill = () => (
  <svg viewBox="0 0 120 56" aria-hidden="true">
    <rect x="1" y="1" width="118" height="54" rx="5" fill="#d9f0dc" stroke="#7fb889" strokeWidth="2" />
    <rect x="7" y="7" width="106" height="42" rx="3" fill="none" stroke="#9fcca6" strokeWidth="1.5" />
    <ellipse cx="60" cy="28" rx="15" ry="16" fill="#bfe2c5" stroke="#7fb889" strokeWidth="1.5" />
    <text x="60" y="35" textAnchor="middle" fontSize="20" fontWeight="700" fill="#3f8a4d" fontFamily="Georgia, serif">$</text>
    <text x="16" y="21" fontSize="11" fontWeight="700" fill="#5a9e66" fontFamily="Georgia, serif">100</text>
    <text x="104" y="47" textAnchor="end" fontSize="11" fontWeight="700" fill="#5a9e66" fontFamily="Georgia, serif">100</text>
  </svg>
);

export default async function Login({ searchParams }: PageProps<"/login">) {
  const { e } = await searchParams;
  return (
    <main className={s.stage}>
      <div className={s.rain} aria-hidden="true">
        {bills.map(([left, dur, delay, scale, dir], i) => (
          <span
            key={i}
            className={s.bill}
            style={{ left: `${left}%`, animationDuration: `${dur}s`, animationDelay: `${delay}s`, "--s": scale, "--d": dir } as React.CSSProperties}
          >
            <span className={s.sway} style={{ animationDuration: `${dur / 3}s` }}><Bill /></span>
          </span>
        ))}
      </div>

      <form action={unlock} className={s.glass}>
        <div className={s.mark} aria-hidden="true">₹</div>
        <h1 className={s.title}>Welcome home</h1>
        <p className={s.sub}>Enter your PIN to open Our Money</p>
        <PinInput error={!!e} />
        <p role="alert" className={s.error}>
          {e === "wait" ? "Too many tries. Wait a few minutes." : e ? "That PIN didn’t work. Try again." : ""}
        </p>
      </form>
    </main>
  );
}
