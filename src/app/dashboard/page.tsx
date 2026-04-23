import { redirect } from "next/navigation";
import Link from "next/link";
import { Clock, Play, ChevronRight, CheckCircle2, Circle } from "lucide-react";
import { createClient } from "@/lib/supabase-server";
import { TopBar } from "@/components/TopBar";
import { ProgressBar } from "@/components/ProgressBar";
import type { Module, ModuleItem, Profile, UserProgress } from "@/lib/types";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // Parallel fetch: profile, modules+items, progress
  const [profileRes, modulesRes, itemsRes, progressRes] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).single(),
    supabase.from("modules").select("*").eq("is_published", true).order("sort_order"),
    supabase.from("module_items").select("*").order("sort_order"),
    supabase.from("user_progress").select("*").eq("user_id", user.id),
  ]);

  const profile = profileRes.data as Profile | null;
  const modulesRaw = (modulesRes.data ?? []) as Omit<Module, "items">[];
  const items = (itemsRes.data ?? []) as ModuleItem[];
  const progress = (progressRes.data ?? []) as UserProgress[];

  if (!profile) {
    return (
      <div className="min-h-screen bg-neutral-950 text-white p-10">
        Profile not found. Contact your admin.
      </div>
    );
  }

  const completedIds = new Set(progress.map((p) => p.item_id));
  const modules: Module[] = modulesRaw.map((m) => ({
    ...m,
    items: items.filter((i) => i.module_id === m.id),
  }));

  const moduleProgress = (m: Module) => {
    const total = m.items.length;
    const done = m.items.filter((i) => completedIds.has(i.id)).length;
    return { total, done, pct: total ? Math.round((done / total) * 100) : 0 };
  };

  const overall = {
    total: items.length,
    done: items.filter((i) => completedIds.has(i.id)).length,
  };
  const overallPct = overall.total ? Math.round((overall.done / overall.total) * 100) : 0;

  const nextUp = modules.find((m) => moduleProgress(m).pct < 100);

  return (
    <div className="min-h-screen bg-neutral-950 text-white">
      <TopBar
        userName={profile.full_name}
        userRole={profile.role}
        isAdmin={profile.is_admin}
      />

      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="mb-10 flex items-end justify-between flex-wrap gap-6">
          <div>
            <div className="text-xs font-mono tracking-widest text-[#03fcfc] mb-2">
              ONBOARDING SEQUENCE // ACTIVE
            </div>
            <h1 className="text-5xl font-black tracking-tight">
              Welcome, {profile.full_name.split(" ")[0]}.
            </h1>
            <p className="text-neutral-400 mt-2 max-w-xl">
              Complete each module in sequence. Your progress saves automatically.
            </p>
          </div>

          <div className="border border-neutral-800 bg-neutral-900 p-6 min-w-[280px]">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="text-[10px] font-mono tracking-widest text-neutral-500">OVERALL</div>
                <div className="text-3xl font-bold mt-1">{overallPct}%</div>
              </div>
              <div className="text-right">
                <div className="text-[10px] font-mono tracking-widest text-neutral-500">COMPLETE</div>
                <div className="text-3xl font-bold mt-1">
                  {overall.done}
                  <span className="text-neutral-600">/{overall.total}</span>
                </div>
              </div>
            </div>
            <ProgressBar pct={overallPct} />
          </div>
        </div>

        {nextUp && (
          <Link
            href={`/modules/${nextUp.id}`}
            className="mb-10 border border-[#03fcfc] bg-[#03fcfc]/5 p-6 flex items-center justify-between gap-6 flex-wrap hover:bg-[#03fcfc]/10 transition-colors"
          >
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 bg-[#03fcfc] text-black flex items-center justify-center">
                <Play className="w-6 h-6 fill-black" />
              </div>
              <div>
                <div className="text-[10px] font-mono tracking-widest text-[#03fcfc]">NEXT UP</div>
                <div className="text-xl font-bold mt-1">{nextUp.title}</div>
                <div className="text-sm text-neutral-400 mt-1 flex items-center gap-3">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {nextUp.duration_label}
                  </span>
                  <span>•</span>
                  <span>
                    {moduleProgress(nextUp).done}/{moduleProgress(nextUp).total} items done
                  </span>
                </div>
              </div>
            </div>
            <div className="bg-[#03fcfc] text-black font-bold px-6 py-3 flex items-center gap-2">
              RESUME
              <ChevronRight className="w-4 h-4" />
            </div>
          </Link>
        )}

        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xs font-mono tracking-widest text-neutral-500">ALL MODULES</h2>
          <div className="text-xs font-mono text-neutral-600">[ {modules.length} TOTAL ]</div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {modules.map((m, idx) => {
            const p = moduleProgress(m);
            const isDone = p.pct === 100;
            return (
              <Link
                key={m.id}
                href={`/modules/${m.id}`}
                className="group text-left border border-neutral-800 bg-neutral-900 hover:border-[#03fcfc] transition-colors p-6"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="text-[10px] font-mono text-neutral-500 tracking-widest">
                      {String(idx + 1).padStart(2, "0")}
                    </div>
                    <div className="text-[10px] font-mono tracking-widest px-2 py-1 bg-neutral-800 text-neutral-400">
                      {m.category.toUpperCase()}
                    </div>
                  </div>
                  {isDone ? (
                    <CheckCircle2 className="w-5 h-5 text-[#03fcfc]" />
                  ) : (
                    <Circle className="w-5 h-5 text-neutral-700" />
                  )}
                </div>

                <h3 className="text-xl font-bold mb-2 group-hover:text-[#03fcfc] transition-colors">
                  {m.title}
                </h3>

                <div className="text-xs text-neutral-500 flex items-center gap-3 mb-5">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {m.duration_label}
                  </span>
                  <span>•</span>
                  <span>{m.items.length} items</span>
                </div>

                <div className="flex items-center justify-between mb-2">
                  <div className="text-[10px] font-mono tracking-widest text-neutral-500">
                    PROGRESS
                  </div>
                  <div className="text-[10px] font-mono text-neutral-400">
                    {p.done}/{p.total} • {p.pct}%
                  </div>
                </div>
                <ProgressBar pct={p.pct} />
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
