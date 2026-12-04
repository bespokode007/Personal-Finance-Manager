import { redirect } from "next/navigation";
import { AccountForm, readAccount } from "@/components/AccountForm";
import { Back } from "@/components/Back";
import { supabase } from "@/lib/supabase";

export const instant = false;

async function create(form: FormData) {
  "use server";
  const a = readAccount(form);
  if (!a) redirect("/accounts/new?e=1");
  const { error } = await (await supabase()).from("accounts").insert(a);
  if (error) throw error;
  redirect("/accounts");
}

export default async function NewAccount({ searchParams }: PageProps<"/accounts/new">) {
  const { e } = await searchParams;
  return (
    <>
      <Back href="/accounts" label="Accounts" />
      <h1 className="large-title">New account</h1>
      <AccountForm action={create} error={!!e} />
    </>
  );
}
