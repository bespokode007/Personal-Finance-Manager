import { redirect } from "next/navigation";
import { Back } from "@/components/Back";
import { GoldForm, readGold } from "@/components/GoldForm";
import { supabase } from "@/lib/supabase";

export const instant = false;

async function create(form: FormData) {
  "use server";
  const g = readGold(form);
  if (!g) redirect("/accounts/gold/new?e=1");
  const { error } = await (await supabase()).from("gold_items").insert(g);
  if (error) throw error;
  redirect("/accounts/gold");
}

export default async function NewGold({ searchParams }: PageProps<"/accounts/gold/new">) {
  const { e } = await searchParams;
  return (
    <>
      <Back href="/accounts/gold" label="Gold" />
      <h1 className="large-title">New item</h1>
      <GoldForm action={create} error={!!e} />
    </>
  );
}
