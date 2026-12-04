import { notFound, redirect } from "next/navigation";
import { AccountForm, readAccount } from "@/components/AccountForm";
import { Back } from "@/components/Back";
import { loadAccounts } from "@/lib/data";
import { supabase } from "@/lib/supabase";

export const instant = false;

async function save(form: FormData) {
  "use server";
  const id = String(form.get("id"));
  const a = readAccount(form);
  if (!a) redirect(`/accounts/${encodeURIComponent(id)}?e=1`);
  const { error } = await (await supabase()).from("accounts").update(a).eq("id", id);
  if (error) throw error;
  redirect("/accounts");
}

export default async function EditAccount({ params, searchParams }: PageProps<"/accounts/[id]">) {
  const [{ id }, { e }] = await Promise.all([params, searchParams]);
  const account = (await loadAccounts()).find((a) => a.id === id);
  if (!account) notFound();
  return (
    <>
      <Back href="/accounts" label="Accounts" />
      <h1 className="large-title">{account.name}</h1>
      <AccountForm action={save} account={account} error={!!e} />
    </>
  );
}
