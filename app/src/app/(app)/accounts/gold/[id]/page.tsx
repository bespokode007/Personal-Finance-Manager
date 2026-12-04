import { notFound, redirect } from "next/navigation";
import { Back } from "@/components/Back";
import { GoldForm, readGold } from "@/components/GoldForm";
import { loadGold } from "@/lib/data";
import { supabase } from "@/lib/supabase";

export const instant = false;

async function save(form: FormData) {
  "use server";
  const id = String(form.get("id"));
  const g = readGold(form);
  if (!g) redirect(`/accounts/gold/${encodeURIComponent(id)}?e=1`);
  const { error } = await (await supabase()).from("gold_items").update(g).eq("id", id);
  if (error) throw error;
  redirect("/accounts/gold");
}

async function remove(form: FormData) {
  "use server";
  const { error } = await (await supabase()).from("gold_items").delete().eq("id", String(form.get("id")));
  if (error) throw error;
  redirect("/accounts/gold");
}

export default async function EditGold({ params, searchParams }: PageProps<"/accounts/gold/[id]">) {
  const [{ id }, { e }] = await Promise.all([params, searchParams]);
  const item = (await loadGold()).find((g) => g.id === id);
  if (!item) notFound();
  return (
    <>
      <Back href="/accounts/gold" label="Gold" />
      <h1 className="large-title">{item.name}</h1>
      <GoldForm action={save} item={item} error={!!e} />
      <form action={remove} style={{ marginTop: 12 }}>
        <input type="hidden" name="id" value={item.id} />
        <button className="head-btn" style={{ color: "var(--danger-text)", width: "100%" }}>Remove item</button>
      </form>
    </>
  );
}
