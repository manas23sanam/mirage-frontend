"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { RadarChart, Radar, PolarGrid, PolarAngleAxis,
         ResponsiveContainer, Tooltip } from "recharts";
import TopBar from "@/components/layout/TopBar";
import WeekChart from "@/components/dashboard/WeekChart";
import XPBar from "@/components/dashboard/XPBar";
import { useAuthStore } from "@/lib/store";
import { progressApi } from "@/lib/api";
import { EXERCISES } from "@/lib/exercises";

interface HistoryRow {
  exercise_key:   string;
  session_count:  number;
  avg_form_score: number;
  total_reps:     number;
  total_xp:       number;
}

const DEMO_HISTORY: HistoryRow[] = [
  { exercise_key: "mini_squat",              session_count: 24, avg_form_score: 91, total_reps: 288, total_xp: 3200 },
  { exercise_key: "sit_to_stand",            session_count: 15, avg_form_score: 86, total_reps: 150, total_xp: 1900 },
  { exercise_key: "shoulder_circle",         session_count: 18, avg_form_score: 78, total_reps: 360, total_xp: 2100 },
  { exercise_key: "pendulum_shoulder",       session_count: 12, avg_form_score: 82, total_reps: 240, total_xp: 1400 },
  { exercise_key: "upper_trapezius_stretch", session_count: 10, avg_form_score: 88, total_reps:   0, total_xp:  900 },
];

function formColor(score: number) {
  return score >= 85 ? "#22c55e" : score >= 70 ? "#a78bfa" : "#f59e0b";
}

export default function ProgressPage() {
  const user = useAuthStore((s) => s.user);
  const [history, setHistory] = useState<HistoryRow[]>(DEMO_HISTORY);

  useEffect(() => {
    progressApi.history()
      .then((r) => setHistory(r.data))
      .catch(() => {});
  }, []);

  const radarData = history.map((h) => {
    const ex = EXERCISES.find((e) => e.key === h.exercise_key);
    return { subject: ex?.name.split(" ")[0] ?? h.exercise_key, score: h.avg_form_score };
  });

  return (
    <div className="flex-1 overflow-y-auto">
      <TopBar title="Progress" />

      <div className="px-8 py-7 max-w-[1100px]">

        <div className="mb-7">
          <h1 className="page-title mb-1">Your progress</h1>
          <p className="text-[13px] text-white/45">Track your recovery and improvements over time.</p>
        </div>

        <div className="mb-5">
          <XPBar xp={user?.xp ?? 670} level={user?.level ?? 4} />
        </div>

        {/* Summary stats */}
        <div className="grid grid-cols-4 gap-3.5 mb-7">
          {[
            { val: "84%",  label: "Avg form this month",  delta: "↑ 8% from last month", color: "#22c55e" },
            { val: "1,240 XP", label: "Total XP earned", delta: "Level 4 → 5 in progress", color: "#a78bfa" },
            { val: "18°",  label: "Shoulder ROM gained",  delta: "↑ vs. first session",   color: "#14b8a6" },
            { val: `${user?.streak_days ?? 7} 🔥`, label: "Current streak", delta: "Personal best!", color: "#f59e0b" },
          ].map(({ val, label, delta, color }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              className="card px-4 py-4"
            >
              <p className="font-display text-[24px] font-bold" style={{ color }}>{val}</p>
              <p className="text-[11px] text-white/35 mt-0.5">{label}</p>
              <p className="text-[11px] mt-1" style={{ color }}>{delta}</p>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-[1fr_280px] gap-5 mb-7">
          <WeekChart />

          {/* Radar chart */}
          <div className="card p-5">
            <h3 className="font-display text-[14px] font-semibold mb-4">Form by exercise</h3>
            <ResponsiveContainer width="100%" height={180}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.07)" />
                <PolarAngleAxis
                  dataKey="subject"
                  tick={{ fill: "rgba(255,255,255,0.35)", fontSize: 11 }}
                />
                <Radar
                  name="Form score"
                  dataKey="score"
                  stroke="#7c5ff5"
                  fill="#7c5ff5"
                  fillOpacity={0.2}
                />
                <Tooltip
                  contentStyle={{
                    background: "#13131f",
                    border: "0.5px solid rgba(255,255,255,0.12)",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Exercise history table */}
        <div className="card p-5">
          <h3 className="font-display text-[15px] font-semibold mb-4">Exercise history</h3>
          <div className="flex flex-col gap-2.5">
            {history.map((h) => {
              const ex = EXERCISES.find((e) => e.key === h.exercise_key);
              const color = formColor(h.avg_form_score);
              return (
                <div
                  key={h.exercise_key}
                  className="flex items-center gap-4 px-4 py-3 bg-bg rounded-lg
                             border border-border hover:border-border-strong transition-colors"
                >
                  <span className="text-[18px] w-7 flex-shrink-0">{ex?.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-medium">{ex?.name ?? h.exercise_key}</p>
                    <p className="text-[11px] text-white/35 mt-0.5">
                      {h.session_count} sessions · {h.total_reps} total reps
                    </p>
                  </div>
                  <div className="text-right">
                    <p
                      className="text-[13px] font-semibold px-2.5 py-1 rounded-full text-[11px]"
                      style={{
                        background: `${color}18`,
                        color,
                        border: `0.5px solid ${color}30`,
                      }}
                    >
                      {h.avg_form_score}% avg form
                    </p>
                    <p className="text-[11px] text-white/25 mt-1 text-right">
                      {h.total_xp.toLocaleString()} XP
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}
