import { redirect } from "next/navigation";
import { Empty } from "@/components/Empty";
import { supabase } from "@/lib/supabase";

async function signOut() {
  "use server";
  await (await supabase()).auth.signOut();
  redirect("/login");
}

export default function Page() {
  return (
    <>
      <form action={signOut} style={{ position: "absolute", top: "calc(12px + env(safe-area-inset-top))", right: 20 }}>
        <button className="head-btn">Switch user</button>
      </form>
      <Empty title="Home" note="Net worth and this month arrive in Phase 4." />
    </>
  );
}
