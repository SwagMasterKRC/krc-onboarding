import { redirect, notFound } from "next/navigation";
import { createClient } from "@/lib/supabase-server";
import { TopBar } from "@/components/TopBar";
import type { Module, ModuleItem, Profile } from "@/lib/types";
import { ModuleViewClient } from "./ModuleViewClient";

export default async function ModulePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [profileRes, moduleRes, itemsRes, progressRes] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).single(),
    supabase.from("modules").select("*").eq("id", id).single(),
    supabase.from("module_items").select("*").eq("module_id", id).order("sort_order"),
    supabase.from("user_progress").select("item_id").eq("user_id", user.id),
  ]);

  const profile = profileRes.data as Profile | null;
  const moduleData = moduleRes.data;
  const items = (itemsRes.data ?? []) as ModuleItem[];
  const completedIds = (progressRes.data ?? []).map((r: any) => r.item_id) as string[];

  if (!moduleData || !profile) notFound();

  const fullModule: Module = { ...moduleData, items };

  return (
    <div className="min-h-screen bg-neutral-950 text-white">
      <TopBar
        userName={profile.full_name}
        userRole={profile.role}
        isAdmin={profile.is_admin}
      />
      <ModuleViewClient module={fullModule} initialCompletedIds={completedIds} />
    </div>
  );
}
