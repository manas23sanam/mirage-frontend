"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronRight, Play } from "lucide-react";
import { useRouter } from "next/navigation";
import { BodyArea, Exercise, AREA_COLORS } from "@/lib/exercises";
import clsx from "clsx";

// ─── Single exercise card inside the drawer ───────────────────────────────────

function ExerciseCard({ ex, onStart }: { ex: Exercise; onStart: () => void }) {
  return (
    <div
      onClick={onStart}
      className="bg-bg rounded-xl border border-border hover:border-brand-purple/40
                 hover:bg-brand-purple/4 transition-all cursor-pointer group"
    >
      <div className="p-4">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 rounded-lg bg-brand-purple/10 flex items-center
                          justify-center text-[18px] flex-shrink-0">
            {ex.emoji}
          </div>
          <div>
            <p className="text-[13px] font-medium">{ex.name}</p>
            <p className="text-[11px] text-white/35 mt-0.5">
              {ex.sets} sets ·{" "}
              {ex.reps ? `${ex.reps} reps` : `hold ${ex.hold_seconds}s each`}
            </p>
          </div>
        </div>

        <p className="text-[12px] text-white/40 leading-relaxed mb-3 line-clamp-2">
          {ex.description}
        </p>

        <div className="flex flex-wrap gap-1.5 mb-4">
          {ex.clinical_tags.map((t) => (
            <span key={t} className="text-[10px] px-2 py-0.5 rounded-full
                                     bg-white/6 text-white/40">
              {t}
            </span>
          ))}
        </div>

        <div className="flex items-center justify-between">
          <span className="text-[11px] text-white/30">
            📹 {ex.video_duration} guide available
          </span>
          <button
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px]
                       font-medium bg-brand-purple/15 text-brand-purple-lt border
                       border-brand-purple/25 hover:bg-brand-purple hover:text-white
                       transition-all group-hover:border-brand-purple/50"
          >
            <Play size={11} />
            Start
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Body area card + collapsible drawer ─────────────────────────────────────

interface BodyAreaCardProps {
  area:      BodyArea;
  exercises: Exercise[];
  isOpen:    boolean;
  onToggle:  () => void;
}

export default function BodyAreaCard({
  area, exercises, isOpen, onToggle,
}: BodyAreaCardProps) {
  const router = useRouter();
  const colors = AREA_COLORS[area.color];

  const handleStart = (ex: Exercise) => {
    router.push(`/app/session/${ex.key}`);
  };

  return (
    <div>
      {/* Area card */}
      <div
        onClick={onToggle}
        className={clsx(
          "rounded-xl2 border cursor-pointer transition-all duration-200 p-5",
          "hover:-translate-y-0.5 hover:border-border-strong",
          isOpen
            ? "bg-bg-2 border-opacity-60"
            : "bg-bg-2 border-border"
        )}
        style={isOpen ? {
          borderColor: colors.border,
          background: colors.bg,
        } : {}}
      >
        {/* Icon */}
        <div
          className="w-11 h-11 rounded-[10px] flex items-center justify-center
                     text-[22px] mb-3"
          style={{ background: colors.tag }}
        >
          {area.icon}
        </div>

        {/* Tag */}
        <span
          className="text-[10px] font-semibold px-2 py-0.5 rounded-full mb-2 inline-block"
          style={{ background: colors.tag, color: colors.text }}
        >
          {area.tag}
        </span>

        {/* Title */}
        <h3 className="font-display text-[15px] font-600 mb-1">{area.label}</h3>
        <p className="text-[12px] text-white/35 mb-3">{area.subtitle}</p>

        {/* Footer row */}
        <div className="flex items-center justify-between">
          <span className="text-[11px] text-white/25 bg-white/6 px-2 py-0.5 rounded-full">
            {exercises.length} {exercises.length === 1 ? "exercise" : "exercises"}
          </span>
          <ChevronRight
            size={14}
            className={clsx(
              "text-white/25 transition-transform duration-200",
              isOpen && "rotate-90"
            )}
          />
        </div>
      </div>

      {/* Animated drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="drawer"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="mt-2"
          >
            <div className="bg-bg-2 border border-border-strong rounded-xl2 p-5">
              {/* Drawer header */}
              <div className="flex items-center justify-between mb-4">
                <span className="font-display text-[14px] font-semibold">
                  {area.icon} {area.label} exercises
                </span>
                <button
                  onClick={(e) => { e.stopPropagation(); onToggle(); }}
                  className="w-7 h-7 rounded-lg bg-white/6 border-0 text-white/40
                             hover:text-white flex items-center justify-center
                             cursor-pointer transition-colors"
                >
                  <X size={14} />
                </button>
              </div>

              {/* Description */}
              <p className="text-[12px] text-white/40 mb-4 leading-relaxed">
                {area.description}
              </p>

              {/* Exercise grid */}
              <div className={clsx(
                "grid gap-3",
                exercises.length > 1 ? "grid-cols-2" : "grid-cols-1"
              )}>
                {exercises.map((ex) => (
                  <ExerciseCard
                    key={ex.key}
                    ex={ex}
                    onStart={() => handleStart(ex)}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
