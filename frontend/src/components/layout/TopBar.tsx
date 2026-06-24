"use client";
import { Bell, Flame } from "lucide-react";
import { useAuthStore } from "@/lib/store";

interface TopBarProps { title: string; }

export default function TopBar({ title }: TopBarProps) {
  const user = useAuthStore((s) => s.user);

  return (
    <header className="bg-bg-1 border-b border-border px-8 py-3.5 flex items-center
                       justify-between sticky top-0 z-40">
      <span className="font-display text-[15px] font-semibold">{title}</span>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1 bg-amber-500/10 border border-amber-500/20
                        rounded-full px-2.5 py-1 text-[11px] text-amber-400">
          <Flame size={11} />
          {user?.streak_days ?? 0} day streak
        </div>

        <button className="w-8 h-8 rounded-lg border border-border flex items-center
                           justify-center text-white/40 hover:text-white transition-colors">
          <Bell size={15} />
        </button>

        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-purple to-brand-purple-lt
                        flex items-center justify-center text-[12px] font-semibold">
          {user?.name?.[0]?.toUpperCase() ?? "M"}
        </div>
      </div>
    </header>
  );
}
