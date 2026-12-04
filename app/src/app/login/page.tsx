import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { supabase } from "@/lib/supabase";

// Reads search params on every request.
export const instant = false;

async function sendLink(form: FormData) {
  "use server";
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const origin = (await headers()).get("origin");
  const { error } = await (await supabase()).auth.signInWithOtp({
    email,
    // Only the two accounts created in Supabase can sign in; nobody can sign up.
    options: { shouldCreateUser: false, emailRedirectTo: `${origin}/auth/callback` },
  });
  if (error) console.error("sign-in failed:", error.status, error.code, error.message);
  redirect(!error ? "/login?sent=1" : error.status === 429 ? "/login?e=wait" : "/login?e=1");
}

export default async function Login({ searchParams }: PageProps<"/login">) {
  const q = await searchParams;
  return (
    <main className="screen" style={{ maxWidth: 420 }}>
      <h1 className="large-title">Our Money</h1>
      {q.sent ? (
        <p>Check your email for a sign-in link.</p>
      ) : (
        <form action={sendLink} style={{ display: "grid", gap: 14 }}>
          <label htmlFor="email" className="footnote">Email</label>
          <input id="email" name="email" type="email" required autoComplete="email" className="input" />
          {q.e && <p role="alert" style={{ color: "var(--danger-text)", margin: 0, fontSize: 15 }}>{q.e === "wait" ? "Too many sign-in emails just now. Try again in an hour." : "That email can’t sign in here."}</p>}
          <button className="btn-primary">Send sign-in link</button>
        </form>
      )}
    </main>
  );
}
