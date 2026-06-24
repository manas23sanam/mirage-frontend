"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import TopBar from "@/components/layout/TopBar";
import BodyAreaCard from "@/components/exercises/BodyAreaCard";
import WeekChart from "@/components/dashboard/WeekChart";
import XPBar from "@/components/dashboard/XPBar";
import { BODY_AREAS, EXERCISES_BY_AREA } from "@/lib/exercises";
import { useAuthStore } from "@/lib/store";
import { progressApi } from "@/lib/api";

interface Summary {
  total_reps_week: number;
  avg_form_score: number;
  xp_this_week: number;
  total_xp: number;
  level: number;
  streak_days: number;
  day_chart: Record<string, number>;
  sessions_count: number;
}

const DEMO_SUMMARY: Summary = {
  total_reps_week: 247,
  avg_form_score:  84,
  xp_this_week:    1240,
  total_xp:        670,
  level:           4,
  streak_days:     7,
  day_chart:       {},
  sessions_count:  12,
};

export default function DashboardPage() {
  const user                    = useAuthStore((s) => s.user);
  const [openArea, setOpenArea] = useState<string | null>(null);
  const [summary, setSummary]   = useState<Summary>(DEMO_SUMMARY);

  useEffect(() => {
    progressApi.summary()
      .then((r) => setSummary(r.data))
      .catch(() => {}); // fallback to demo data
  }, []);

  const toggle = (key: string) =>
    setOpenArea((prev) => (prev === key ? null : key));

  const hour    = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div className="flex-1 overflow-y-auto">
      <TopBar title="Dashboard" />

      <div className="px-8 py-7 max-w-[1100px]">

        {/* Greeting */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-7"
        >
          <h1 className="page-title mb-1">
            {greeting}, {user?.name?.split(" ")[0] ?? "there"} 👋
          </h1>
          <p className="text-[13px] text-white/45">
            You have {EXERCISES_BY_AREA.neck.length +
              EXERCISES_BY_AREA.shoulder.length +
              EXERCISES_BY_AREA.hip.length}{" "}
            exercises available. Let&apos;s keep that streak going.
          </p>
        </motion.div>

        {/* XP bar */}
        <div className="mb-5">
          <XPBar xp={user?.xp ?? summary.total_xp} level={user?.level ?? summary.level} />
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-4 gap-3.5 mb-7">
          {[
            { val: summary.total_reps_week, unit: "reps",  label: "This week",         delta: "↑ 12 from last week" },
            { val: `${summary.avg_form_score}%`, unit: "", label: "Avg form score",     delta: "↑ 3% improvement" },
            { val: `${summary.xp_this_week.toLocaleString()} XP`, unit: "", label: "XP earned",   delta: `Level ${summary.level + 1} in progress` },
            { val: `${user?.streak_days ?? summary.streak_days} 🔥`, unit: "", label: "Day streak", delta: "Personal best!" },
          ].map(({ val, unit, label, delta }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              className="card px-4 py-4"
            >
              <p className="font-display text-[24px] font-bold">
                {val}<span className="text-[14px] text-white/30 ml-1">{unit}</span>
              </p>
              <p className="text-[11px] text-white/35 mt-0.5">{label}</p>
              <p className="text-[11px] text-green-400 mt-1">{delta}</p>
            </motion.div>
          ))}
        </div>

        {/* Week chart */}
        <div className="mb-7">
          <WeekChart data={summary.day_chart} />
        </div>

        {/* Exercise library */}
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-[16px] font-semibold">Exercise library</h2>
          <span className="text-[12px] text-white/30">Tap an area to explore</span>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {BODY_AREAS.map((area) => (
            <BodyAreaCard
              key={area.key}
              area={area}
              exercises={EXERCISES_BY_AREA[area.key] ?? []}
              isOpen={openArea === area.key}
              onToggle={() => toggle(area.key)}
            />
          ))}
        </div>

      </div>
    </div>
  );
}
