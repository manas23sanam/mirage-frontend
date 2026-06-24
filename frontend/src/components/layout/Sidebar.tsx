"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, Dumbbell, Play, BarChart2,
  Calendar, Camera, Settings, LogOut, Flame,
} from "lucide-react";
import { useAuthStore } from "@/lib/store";
import clsx from "clsx";

const NAV = [
  { href: "/app",          label: "Dashboard",       Icon: LayoutDashboard },
  { href: "/app/exercises",label: "Exercises",       Icon: Dumbbell },
  { href: "/app/learn",    label: "Learn",            Icon: Play },
  { href: "/app/progress", label: "Progress",         Icon: BarChart2 },
  { href: "/app/schedule", label: "Schedule",         Icon: Calendar },
];

const DEVICE = [
  { href: "/app/camera",   label: "Connect camera",  Icon: Camera },
  { href: "/app/settings", label: "Settings",        Icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router   = useRouter();
  const { user, clearAuth } = useAuthStore();

  const isActive = (href: string) =>
    href === "/app" ? pathname === "/app" : pathname.startsWith(href);

  return (
    <aside className="w-[220px] min-h-screen bg-bg-1 border-r border-border flex flex-col flex-shrink-0">

      {/* Brand */}
      <div className="px-5 py-[22px] border-b border-border">
        <span className="font-display text-[20px] font-bold tracking-tight">
          Mir<span className="text-brand-purple-lt">age</span>
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2.5 py-3">
        <p className="section-label px-2.5 mb-1 mt-2">Main</p>
        {NAV.map(({ href, label, Icon }) => (
          <Link
            key={href}
            href={href}
            className={clsx(
              "flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm mb-0.5 transition-all",
              isActive(href)
                ? "bg-brand-purple/10 text-brand-purple-lt"
                : "text-white/50 hover:bg-white/4 hover:text-white"
            )}
          >
            <Icon size={16} />
            {label}
          </Link>
        ))}

        <div className="h-px bg-border my-3" />
        <p className="section-label px-2.5 mb-1">Device</p>
        {DEVICE.map(({ href, label, Icon }) => (
          <Link
            key={href}
            href={href}
            className={clsx(
              "flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm mb-0.5 transition-all",
              isActive(href)
                ? "bg-brand-purple/10 text-brand-purple-lt"
                : "text-white/50 hover:bg-white/4 hover:text-white"
            )}
          >
            <Icon size={16} />
            {label}
          </Link>
        ))}
      </nav>

      {/* User */}
      <div className="px-2.5 py-3 border-t border-border">
        {/* Streak */}
        <div className="flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/20
                        rounded-full px-3 py-1.5 text-[11px] text-amber-400 mb-2 mx-1">
          <Flame size={12} />
          {user?.streak_days ?? 0} day streak
        </div>
        {/* Avatar row */}
        <div className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg
                        hover:bg-white/4 cursor-pointer transition-colors group">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-purple to-brand-purple-lt
                          flex items-center justify-center text-[13px] font-semibold flex-shrink-0">
            {user?.name?.[0]?.toUpperCase() ?? "M"}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[13px] font-medium truncate">{user?.name ?? "User"}</p>
            <p className="text-[11px] text-white/30">
              Level {user?.level ?? 1} · {user?.xp ?? 0} XP
            </p>
          </div>
          <LogOut
            size={14}
            className="text-white/20 group-hover:text-white/50 transition-colors"
            onClick={() => { clearAuth(); router.push("/"); }}
          />
        </div>
      </div>

    </aside>
  );
}
