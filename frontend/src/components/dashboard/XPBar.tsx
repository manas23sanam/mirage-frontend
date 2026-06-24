"use client";
import { Zap } from "lucide-react";

interface XPBarProps {
  xp: number;
  level: number;
}

function xpForLevel(level: number): number {
  return level * (level - 1) * 100;
}
function xpForNextLevel(level: number): number {
  return level * level * 100;
}

export default function XPBar({ xp, level }: XPBarProps) {
  const current  = xp - xpForLevel(level);
  const needed   = xpForNextLevel(level) - xpForLevel(level);
  const pct      = Math.min(100, (current / needed) * 100);

  return (
    <div className="card px-4 py-3.5">
      <div className="flex items-center justify-between text-[12px] text-white/40 mb-2.5">
        <span className="flex items-center gap-1">
          <Zap size={12} className="text-brand-purple-lt" />
          Level {level} · {xp.toLocaleString()} XP
        </span>
        <span>{needed - current} XP to Level {level + 1}</span>
      </div>
      <div className="bg-white/6 rounded-full h-[5px]">
        <div
          className="bg-gradient-to-r from-brand-purple to-brand-purple-lt
                     rounded-full h-[5px] transition-all duration-700"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
