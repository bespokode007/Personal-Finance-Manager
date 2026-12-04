import { notFound, redirect } from "next/navigation";
import { Back } from "@/components/Back";
import { ConfirmButton } from "@/components/ConfirmButton";
import { readSubscription, SubscriptionForm } from "@/components/SubscriptionForm";
import { loadSubscriptions } from "@/lib/data";
import { supabase } from "@/lib/supabase";

export const instant = false;

async function save(form: FormData) {
  "use server";
  const id = String(form.get("id"));
  const s = readSubscription(form);
  if (!s) redirect(`/budgets/subscriptions/${encodeURIComponent(id)}?e=1`);
  const { error } = await (await supabase()).from("subscriptions").update(s).eq("id", id);
  if (error) throw error;
  redirect("/budgets");
}

async function remove(form: FormData) {
  "use server";
  const { error } = await (await supabase()).from("subscriptions").delete().eq("id", String(form.get("id")));
  if (error) throw error;
  redirect("/budgets");
}

export default async function EditSubscription({ params, searchParams }: PageProps<"/budgets/subscriptions/[id]">) {
  const [{ id }, { e }] = await Promise.all([params, searchParams]);
  const sub = (await loadSubscriptions()).find((s) => s.id === id);
  if (!sub) notFound();
  return (
    <>
      <Back href="/budgets" label="Budgets" />
      <h1 className="large-title">{sub.name}</h1>
      <SubscriptionForm action={save} sub={sub} error={!!e} />
      <form action={remove} style={{ marginTop: 12 }}>
        <input type="hidden" name="id" value={sub.id} />
        <ConfirmButton label="Remove subscription" />
      </form>
    </>
  );
}
