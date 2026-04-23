"use client";

import { User, LogOut } from "lucide-react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase-client";
import { BrandMark } from "./BrandMark";

type Props = {
  userName: string;
  userRole: string | null;
  isAdmin: boolean;
};

export function TopBar({ userName, userRole, isAdmin }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const supabase = createClient();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  const navItems = [
    { href: "/dashboard", label: "MY TRAINING" },
    ...(isAdmin ? [{ href: "/admin", label: "ADMIN" }] : []),
  ];

  return (
    <div className="border-b border-neutral-800 bg-neutral-950 sticky top-0 z-20">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link href="/dashboard">
          <BrandMark size={36} />
        </Link>

        <div className="flex items-center gap-1">
          {navItems.map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-4 py-2 text-xs font-mono tracking-widest transition-colors ${
                  active ? "bg-[#03fcfc] text-black" : "text-neutral-400 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <div className="text-sm font-medium">{userName}</div>
            <div className="text-[10px] font-mono tracking-widest text-neutral-500">
              {userRole ?? "New Hire"}
            </div>
          </div>
          <div className="w-10 h-10 bg-neutral-800 border border-neutral-700 flex items-center justify-center">
            <User className="w-4 h-4 text-neutral-400" />
          </div>
          <button
            onClick={handleLogout}
            className="p-2 text-neutral-500 hover:text-[#03fcfc] transition-colors"
            title="Sign out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
