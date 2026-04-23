import { redirect } from "next/navigation";
import { CheckCircle2, Users, BarChart3, Presentation, Award } from "lucide-react";
import { createClient } from "@/lib/supabase-server";
import { TopBar } from "@/components/TopBar";
import { ProgressBar } from "@/components/ProgressBar";
import type { Profile } from "@/lib/types";

export default async function AdminPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // Load current user's profile; block non-admins
  const { data: myProfile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();
  const me = myProfile as Profile | null;

  if (!me?.is_admin) {
    return (
      <div className="min-h-screen bg-neutral-950 text-white">
        <TopBar
          userName={me?.full_name ?? "Unknown"}
          userRole={me?.role ?? null}
          isAdmin={false}
        />
        <div className="max-w-4xl mx-auto px-6 py-20 text-center">
          <div className="text-xs font-mono tracking-widest text-red-400 mb-2">
            ACCESS DENIED
          </div>
          <h1 className="text-4xl font-black mb-4">Admin only</h1>
          <p className="text-neutral-400">
            This page requires admin privileges. Contact your admin to request access.
          </p>
        </div>
      </div>
    );
  }

  // Load all profiles, modules, items, progress
  const [profilesRes, moduleCountRes, itemCountRes, progressRes] = await Promise.all([
    supabase.from("profiles").select("*").order("full_name"),
    supabase.from("modules").select("id", { count: "exact", head: true }),
    supabase.from("module_items").select("id", { count: "exact", head: true }),
    supabase.from("user_progress").select("user_id, item_id"),
  ]);

  const profiles = (profilesRes.data ?? []) as Profile[];
  const totalModules = moduleCountRes.count ?? 0;
  const totalItems = itemCountRes.count ?? 0;
  const progress = (progressRes.data ?? []) as { user_id: string; item_id: string }[];

  const progressByUser = new Map<string, number>();
  for (const p of progress) {
    progressByUser.set(p.user_id, (progressByUser.get(p.user_id) ?? 0) + 1);
  }

  const hires = profiles.map((p) => {
    const done = progressByUser.get(p.id) ?? 0;
    const pct = totalItems ? Math.round((done / totalItems) * 100) : 0;
    return { ...p, done, pct };
  });

  const avgProgress = hires.length
    ? Math.round(hires.reduce((a, h) => a + h.pct, 0) / hires.length)
    : 0;
  const completedCount = hires.filter((h) => h.pct === 100).length;

  return (
    <div className="min-h-screen bg-neutral-950 text-white">
      <TopBar userName={me.full_name} userRole={me.role} isAdmin={true} />

      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="mb-10">
          <div className="text-xs font-mono tracking-widest text-[#03fcfc] mb-2">
            ADMIN CONSOLE
          </div>
          <h1 className="text-5xl font-black tracking-tight">Onboarding Overview</h1>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          {[
            { label: "ACTIVE HIRES", val: hires.length, Icon: Users },
            { label: "AVG PROGRESS", val: `${avgProgress}%`, Icon: BarChart3 },
            { label: "MODULES", val: totalModules, Icon: Presentation },
            { label: "COMPLETED", val: completedCount, Icon: Award },
          ].map(({ label, val, Icon }) => (
            <div key={label} className="border border-neutral-800 bg-neutral-900 p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="text-[10px] font-mono tracking-widest text-neutral-500">
                  {label}
                </div>
                <Icon className="w-4 h-4 text-[#03fcfc]" />
              </div>
              <div className="text-3xl font-bold">{val}</div>
            </div>
          ))}
        </div>

        <div className="border border-neutral-800 bg-neutral-900">
          <div className="px-6 py-4 border-b border-neutral-800">
            <div className="text-xs font-mono tracking-widest text-neutral-500">
              NEW HIRE ROSTER
            </div>
          </div>

          {hires.length === 0 ? (
            <div className="px-6 py-12 text-center text-neutral-500 text-sm">
              No hires yet. Have them sign up at /login.
            </div>
          ) : (
            <div>
              {hires.map((h) => (
                <div
                  key={h.id}
                  className="grid grid-cols-12 gap-4 px-6 py-4 border-b border-neutral-800 last:border-0 items-center hover:bg-neutral-800/30"
                >
                  <div className="col-span-4">
                    <div className="font-medium">{h.full_name}</div>
                    <div className="text-xs text-neutral-500">{h.role ?? "New Hire"}</div>
                  </div>
                  <div className="col-span-3 text-xs font-mono text-neutral-400">
                    START: {h.start_date ?? "—"}
                  </div>
                  <div className="col-span-4 flex items-center gap-3">
                    <div className="flex-1">
                      <ProgressBar pct={h.pct} />
                    </div>
                    <div className="text-xs font-mono w-10 text-right">{h.pct}%</div>
                  </div>
                  <div className="col-span-1 text-right">
                    {h.pct === 100 && (
                      <div className="inline-flex items-center gap-1 text-[10px] font-mono tracking-widest text-[#03fcfc]">
                        <CheckCircle2 className="w-3 h-3" />
                        DONE
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-6 text-xs font-mono text-neutral-600">
          [ TO MAKE SOMEONE AN ADMIN: FLIP is_admin = true IN THE profiles TABLE ]
        </div>
      </div>
    </div>
  );
}
