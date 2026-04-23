"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, AlertCircle, ChevronRight } from "lucide-react";
import { createClient } from "@/lib/supabase-client";
import { BrandMark } from "@/components/BrandMark";

export default function LoginPage() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const handleSubmit = async () => {
    setErr("");
    setLoading(true);

    if (mode === "signup") {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName || email.split("@")[0],
            role: role || "New Hire",
          },
        },
      });
      if (error) {
        setErr(error.message);
        setLoading(false);
        return;
      }
      // Supabase may require email confirmation depending on project settings.
      // For internal KRC use, turn off email confirmation in Supabase dashboard.
      router.push("/dashboard");
      router.refresh();
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setErr(error.message);
        setLoading(false);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    }
  };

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
              <div className="text-xs font-mono text-neutral-500 tracking-widest">ACCESS//CONTROL</div>
              <div className="text-2xl font-bold mt-1">
                {mode === "signin" ? "Sign in" : "Create account"}
              </div>
            </div>
            <Lock className="w-6 h-6 text-[#03fcfc]" />
          </div>

          <div className="space-y-4">
            {mode === "signup" && (
              <>
                <div>
                  <label className="text-[10px] font-mono tracking-widest text-neutral-500">
                    FULL NAME
                  </label>
                  <input
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full mt-1 bg-black border border-neutral-800 px-4 py-3 text-white focus:outline-none focus:border-[#03fcfc] text-sm"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono tracking-widest text-neutral-500">
                    ROLE
                  </label>
                  <input
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="e.g. Robotics Intern"
                    className="w-full mt-1 bg-black border border-neutral-800 px-4 py-3 text-white focus:outline-none focus:border-[#03fcfc] text-sm"
                  />
                </div>
              </>
            )}

            <div>
              <label className="text-[10px] font-mono tracking-widest text-neutral-500">EMAIL</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full mt-1 bg-black border border-neutral-800 px-4 py-3 text-white focus:outline-none focus:border-[#03fcfc] font-mono text-sm"
              />
            </div>

            <div>
              <label className="text-[10px] font-mono tracking-widest text-neutral-500">
                PASSWORD
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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
              disabled={loading || !email || !password}
              className="w-full bg-[#03fcfc] hover:bg-[#5afdfd] disabled:opacity-50 disabled:cursor-not-allowed text-black font-bold py-3 transition-colors flex items-center justify-center gap-2 group"
            >
              {loading ? "…" : mode === "signin" ? "AUTHENTICATE" : "CREATE ACCOUNT"}
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              onClick={() => {
                setMode(mode === "signin" ? "signup" : "signin");
                setErr("");
              }}
              className="w-full text-xs font-mono tracking-widest text-neutral-500 hover:text-[#03fcfc] pt-2"
            >
              {mode === "signin" ? "NEED AN ACCOUNT? SIGN UP" : "HAVE AN ACCOUNT? SIGN IN"}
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
