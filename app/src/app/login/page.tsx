import { redirect } from "next/navigation";
import { PinInput } from "@/components/PinInput";
import { supabase } from "@/lib/supabase";
import s from "./login.module.css";

// Reads search params on every request.
export const instant = false;

// One hidden household account; the PIN is its Supabase password, so row-level security
// and a lockout counted in the database (migration 0004) still protect the data.
const email = (process.env.HOUSEHOLD ?? "").split(",")[0]?.split(":").pop()?.trim();

// Locked-until time from the database, or null. Fails closed: if the check can't run, the screen stays locked.
async function lockedUntil(db: Awaited<ReturnType<typeof supabase>>) {
  const { data, error } = await db.rpc("pin_locked_until");
  if (error) {
    console.error("pin lock check failed:", error.message);
    return "unavailable";
  }
  return data as string | null;
}

async function unlock(form: FormData) {
  "use server";
  const db = await supabase();
  if (await lockedUntil(db)) redirect("/login");
  const pin = String(form.get("pin") ?? "");
  const { error } = email && /^\d{6}$/.test(pin) ? await db.auth.signInWithPassword({ email, password: pin }) : { error: { status: 400 } };
  if (!error) {
    await db.rpc("pin_succeeded");
    redirect("/");
  }
  if (error.status !== 429) await db.rpc("pin_failed"); // every wrong PIN counts, whatever the device
  redirect("/login?e=1");
}

export default async function Login({ searchParams }: PageProps<"/login">) {
  const [{ e }, until] = await Promise.all([searchParams, supabase().then(lockedUntil)]);
  const at = until && until !== "unavailable" && new Date(until).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });
  return (
    <main>
      <form action={unlock} className={s.stage}>
        <h1 className={s.title}>Enter PIN</h1>
        <p className={s.sub}>Our Money</p>
        <PinInput error={!!e && !until} locked={!!until}>
          <p role="alert" className={s.error}>
            {until === "unavailable" ? "Can’t check the PIN right now. Try again in a minute." : until ? `Too many wrong tries. Locked until ${at}.` : e ? "That PIN didn’t work. Try again." : ""}
          </p>
        </PinInput>
      </form>
    </main>
  );
}
