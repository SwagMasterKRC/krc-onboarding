"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, AlertCircle, ChevronRight, CheckCircle2 } from "lucide-react";
import { createClient } from "@/lib/supabase-client";
import { BrandMark } from "@/components/BrandMark";

export default function SetPasswordPage() {
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase.auth.getUser();
      if (error || !data.user) {
        router.replace("/login?error=invite_expired");
        return;
      }
      setUserId(data.user.id);

      // Pre-fill from existing profile (if trigger already seeded it, user can edit the default).
      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, role")
        .eq("id", data.user.id)
        .single();
      if (profile) {
        setFullName(profile.full_name ?? "");
        setRole(profile.role ?? "");
      }
      setChecking(false);
    })();
  }, [router, supabase]);

  const handleSubmit = async () => {
    setErr("");
    if (!fullName.trim()) {
      setErr("Display name is required.");
      return;
    }
    if (password.length < 6) {
      setErr("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirm) {
      setErr("Passwords do not match.");
      return;
    }
    if (!userId) {
      setErr("Session expired — please use the invite link again.");
      return;
    }
    setLoading(true);

    const { error: pwErr } = await supabase.auth.updateUser({ password });
    if (pwErr) {
      setErr(pwErr.message);
      setLoading(false);
      return;
    }

    const { error: profileErr } = await supabase
      .from("profiles")
      .update({ full_name: fullName.trim(), role: role.trim() || null })
      .eq("id", userId);
    if (profileErr) {
      setErr(profileErr.message);
      setLoading(false);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-neutral-950 text-white flex items-center justify-center">
        <div className="text-xs font-mono tracking-widest text-neutral-500">VERIFYING INVITE…</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-white flex items-center justify-center p-6 relative overflow-hidden">
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "linear-gradient(rgba(3,252,252,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(3,252,252,0.08) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />
      <div className="absolute top-6 left-6 w-8 h-8 border-t-2 border-l-2 border-[#03fcfc]" />
      <div className="absolute top-6 right-6 w-8 h-8 border-t-2 border-r-2 border-[#03fcfc]" />
      <div className="absolute bottom-6 left-6 w-8 h-8 border-b-2 border-l-2 border-[#03fcfc]" />
      <div className="absolute bottom-6 right-6 w-8 h-8 border-b-2 border-r-2 border-[#03fcfc]" />

      <div className="relative w-full max-w-md">
        <div className="mb-10">
          <BrandMark size={56} />
        </div>

        <div className="bg-neutral-900 border border-neutral-800 p-8">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-neutral-800">
            <div>
              <div className="text-xs font-mono text-neutral-500 tracking-widest">
                INVITE//ACCEPTED
              </div>
              <div className="text-2xl font-bold mt-1">Complete your account</div>
            </div>
            <Lock className="w-6 h-6 text-[#03fcfc]" />
          </div>

          <div className="flex items-start gap-2 text-xs text-neutral-400 bg-[#03fcfc]/5 border border-[#03fcfc]/30 p-3 mb-4">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5 text-[#03fcfc]" />
            <span>Set your display name and a password. You&apos;ll use the email + password to sign in.</span>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-[10px] font-mono tracking-widest text-neutral-500">
                FULL NAME
              </label>
              <input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Steven Kurtin"
                className="w-full mt-1 bg-black border border-neutral-800 px-4 py-3 text-white focus:outline-none focus:border-[#03fcfc] text-sm"
              />
            </div>

            <div>
              <label className="text-[10px] font-mono tracking-widest text-neutral-500">
                ROLE <span className="text-neutral-700">(OPTIONAL)</span>
              </label>
              <input
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. Robotics Intern"
                className="w-full mt-1 bg-black border border-neutral-800 px-4 py-3 text-white focus:outline-none focus:border-[#03fcfc] text-sm"
              />
            </div>

            <div>
              <label className="text-[10px] font-mono tracking-widest text-neutral-500">
                NEW PASSWORD
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full mt-1 bg-black border border-neutral-800 px-4 py-3 text-white focus:outline-none focus:border-[#03fcfc] font-mono text-sm"
              />
            </div>

            <div>
              <label className="text-[10px] font-mono tracking-widest text-neutral-500">
                CONFIRM PASSWORD
              </label>
              <input
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                className="w-full mt-1 bg-black border border-neutral-800 px-4 py-3 text-white focus:outline-none focus:border-[#03fcfc] font-mono text-sm"
              />
            </div>

            {err && (
              <div className="flex items-start gap-2 text-xs text-red-400 bg-red-950/40 border border-red-900 p-3">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{err}</span>
              </div>
            )}

            <button
              onClick={handleSubmit}
              disabled={loading || !fullName || !password || !confirm}
              className="w-full bg-[#03fcfc] hover:bg-[#5afdfd] disabled:opacity-50 disabled:cursor-not-allowed text-black font-bold py-3 transition-colors flex items-center justify-center gap-2 group"
            >
              {loading ? "…" : "SAVE & CONTINUE"}
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>

        <div className="mt-6 text-center text-[10px] font-mono text-neutral-600 tracking-widest">
          KRC INTERNAL // v0.1
        </div>
      </div>
    </div>
  );
}
