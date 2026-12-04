import { redirect } from "next/navigation";
import { supabase } from "@/lib/supabase";

// Reads search params on every request.
export const instant = false;

// HOUSEHOLD in .env.local: "Ali:ali@example.com,Wife:wife@example.com". Server-only, so emails never reach the page.
const people = (process.env.HOUSEHOLD ?? "")
  .split(",")
  .map((p) => p.split(":").map((s) => s.trim()))
  .filter(([name, email]) => name && email);

async function signIn(form: FormData) {
  "use server";
  const email = people.find(([name]) => name === form.get("who"))?.[1];
  const pin = String(form.get("pin") ?? "");
  if (!email || !/^\d{6}$/.test(pin)) redirect("/login?e=1");
  // The PIN is the Supabase password, so row-level security and Supabase's lockout on repeated guesses still apply.
  const { error } = await (await supabase()).auth.signInWithPassword({ email, password: pin });
  if (error) console.error("sign-in failed:", error.status, error.code, error.message);
  redirect(!error ? "/" : error.status === 429 ? "/login?e=wait" : "/login?e=1");
}

export default async function Login({ searchParams }: PageProps<"/login">) {
  const q = await searchParams;
  return (
    <main className="screen" style={{ maxWidth: 420 }}>
      <h1 className="large-title">Our Money</h1>
      <form action={signIn} style={{ display: "grid", gap: 14 }}>
        <fieldset style={{ border: 0, padding: 0, margin: 0, display: "flex", gap: 10 }}>
          <legend className="footnote" style={{ marginBottom: 8 }}>Who&apos;s this?</legend>
          {people.map(([name], i) => (
            <label key={name} className="glass" style={{ flex: 1, borderRadius: 999, minHeight: 44, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, cursor: "pointer" }}>
              <input type="radio" name="who" value={name} required defaultChecked={i === 0} />
              {name}
            </label>
          ))}
        </fieldset>
        <label htmlFor="pin" className="footnote">PIN</label>
        <input id="pin" name="pin" type="password" inputMode="numeric" pattern="\d{6}" maxLength={6} required autoComplete="current-password" className="input" style={{ letterSpacing: 8, fontSize: 22 }} />
        {q.e && (
          <p role="alert" style={{ color: "var(--danger-text)", margin: 0, fontSize: 15 }}>
            {q.e === "wait" ? "Too many tries. Wait a few minutes and try again." : "Wrong PIN."}
          </p>
        )}
        <button className="btn-primary">Sign in</button>
      </form>
    </main>
  );
}
