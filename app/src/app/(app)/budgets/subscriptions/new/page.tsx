import { redirect } from "next/navigation";
import { Back } from "@/components/Back";
import { readSubscription, SubscriptionForm } from "@/components/SubscriptionForm";
import { supabase } from "@/lib/supabase";

export const instant = false;

async function create(form: FormData) {
  "use server";
  const s = readSubscription(form);
  if (!s) redirect("/budgets/subscriptions/new?e=1");
  const { error } = await (await supabase()).from("subscriptions").insert(s);
  if (error) throw error;
  redirect("/budgets");
}

export default async function NewSubscription({ searchParams }: PageProps<"/budgets/subscriptions/new">) {
  const { e } = await searchParams;
  return (
    <>
      <Back href="/budgets" label="Budgets" />
      <h1 className="large-title">New subscription</h1>
      <SubscriptionForm action={create} error={!!e} />
    </>
  );
}
