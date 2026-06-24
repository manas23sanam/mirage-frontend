"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, Play, Square, Camera } from "lucide-react";
import TopBar from "@/components/layout/TopBar";
import FormScoreRing from "@/components/session/FormScoreRing";
import FeedbackPanel from "@/components/session/FeedbackPanel";
import SkeletonCanvas from "@/components/session/SkeletonCanvas";
import XPBar from "@/components/dashboard/XPBar";
import { useSessionWS } from "@/hooks/useSessionWS";
import { useSessionStore, useAuthStore } from "@/lib/store";
import { sessionsApi } from "@/lib/api";
import { EXERCISES } from "@/lib/exercises";

export default function SessionPage() {
  const params    = useParams();
  const router    = useRouter();
  const key       = params.exerciseKey as string;
  const exercise  = EXERCISES.find((e) => e.key === key);
  const user      = useAuthStore((s) => s.user);

  const { activeSessionId, repCount, formScore, feedback, angles, setSession, clearSession } =
    useSessionStore();

  const [isRunning, setIsRunning] = useState(false);
  const [xpGained, setXpGained]  = useState(0);

  useSessionWS(isRunning ? activeSessionId : null);

  async function startSession() {
    if (!exercise) return;
    const res = await sessionsApi.start(exercise.key, exercise.body_area);
    setSession(res.data.session_id, exercise.key);
    setIsRunning(true);
  }

  async function endSession() {
    if (!activeSessionId) return;
    const res = await sessionsApi.end(activeSessionId);
    setXpGained(res.data.xp_earned);
    setIsRunning(false);
    clearSession();
  }

  useEffect(() => () => { clearSession(); }, [clearSession]);

  if (!exercise) {
    return (
      <div className="flex-1 flex items-center justify-center text-white/40">
        Exercise not found
      </div>
    );
  }

  const targetReps = exercise.reps ?? 10;

  return (
    <div className="flex-1 overflow-y-auto">
      <TopBar title={exercise.name} />

      <div className="px-8 py-6 max-w-[1100px]">

        {/* Back */}
        <button
          onClick={() => router.push("/app")}
          className="flex items-center gap-2 text-[13px] text-white/40 hover:text-white
                     transition-colors mb-5 cursor-pointer border-0 bg-transparent"
        >
          <ArrowLeft size={15} />
          Back to exercises
        </button>

        {/* Title row */}
        <div className="mb-6">
          <h1 className="page-title mb-1">{exercise.emoji} {exercise.name}</h1>
          <p className="text-[13px] text-white/40">
            {exercise.body_area === "neck" ? "Neck" :
             exercise.body_area === "shoulder" ? "Shoulder" : "Hip & Lower limb"} ·{" "}
            {exercise.sets} sets ·{" "}
            {exercise.reps ? `${exercise.reps} reps` : `hold ${exercise.hold_seconds}s`} ·{" "}
            {exercise.primary_metric} tracked
          </p>
        </div>

        <div className="grid grid-cols-[1fr_340px] gap-5">

          {/* ── Camera panel ── */}
          <div className="card overflow-hidden">
            {/* Topbar */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-border">
              <span className="font-display text-[14px] font-semibold">Depth camera view</span>
              {isRunning && (
                <span className="flex items-center gap-1.5 text-[11px] text-green-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse-slow" />
                  Live tracking
                </span>
              )}
            </div>

            {/* Skeleton canvas */}
            <SkeletonCanvas angles={angles} isLive={isRunning} />

            {/* Controls */}
            <div className="flex gap-3 p-4">
              {!isRunning ? (
                <button
                  onClick={startSession}
                  className="btn-primary flex-1 flex items-center justify-center gap-2 py-2.5"
                >
                  <Play size={14} />
                  Start session
                </button>
              ) : (
                <button
                  onClick={endSession}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg
                             text-[13px] bg-red-500/10 border border-red-500/25 text-red-400
                             hover:bg-red-500/20 transition-all cursor-pointer"
                >
                  <Square size={13} />
                  End session
                </button>
              )}
              <button
                className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-[13px]
                           btn-ghost"
              >
                <Camera size={13} />
                Camera
              </button>
            </div>
          </div>

          {/* ── Right panel ── */}
          <div className="flex flex-col gap-3.5">

            {/* Form score */}
            <div className="card px-5 py-4">
              <p className="section-label mb-3">Form score</p>
              <FormScoreRing score={isRunning ? formScore : 0} />
            </div>

            {/* Feedback */}
            <div className="card px-5 py-4">
              <FeedbackPanel items={isRunning ? feedback : []} />
            </div>

            {/* Reps */}
            <div className="card px-5 py-4">
              <p className="section-label mb-3">Reps</p>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { num: isRunning ? repCount : "—", label: "Done",    accent: true  },
                  { num: targetReps,                 label: "Target",  accent: false },
                  { num: isRunning ? `${Math.round(formScore)}%` : "—", label: "Form", accent: false },
                ].map(({ num, label, accent }) => (
                  <div
                    key={label}
                    className="bg-bg rounded-lg px-2 py-3 text-center border border-border"
                  >
                    <p className={`font-display text-[26px] font-bold
                                  ${accent ? "text-brand-purple-lt" : "text-white"}`}>
                      {num}
                    </p>
                    <p className="text-[10px] text-white/30 mt-1">{label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* XP bar */}
            <XPBar xp={(user?.xp ?? 670) + xpGained} level={user?.level ?? 4} />

            {/* Exercise info */}
            <div className="card px-5 py-4">
              <p className="section-label mb-2">About this exercise</p>
              <p className="text-[12px] text-white/40 leading-relaxed">
                {exercise.description}
              </p>
              <div className="flex flex-wrap gap-1.5 mt-3">
                {exercise.clinical_tags.map((t) => (
                  <span key={t} className="text-[10px] px-2 py-0.5 rounded-full
                                           bg-white/6 text-white/35">
                    {t}
                  </span>
                ))}
              </div>
            </div>

          </div>
        </div>

        {/* XP earned banner */}
        {xpGained > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-5 bg-brand-purple/10 border border-brand-purple/25
                       rounded-xl px-6 py-4 flex items-center justify-between"
          >
            <div>
              <p className="font-display text-[16px] font-semibold mb-0.5">
                Session complete! 🎉
              </p>
              <p className="text-[13px] text-white/50">
                You completed {repCount} reps with great form.
              </p>
            </div>
            <div className="text-right">
              <p className="font-display text-[28px] font-bold text-brand-purple-lt">
                +{xpGained} XP
              </p>
              <p className="text-[11px] text-white/35">earned this session</p>
            </div>
          </motion.div>
        )}

      </div>
    </div>
  );
}
