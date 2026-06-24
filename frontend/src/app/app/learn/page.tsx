"use client";
import { useState } from "react";
import { Play } from "lucide-react";
import { motion } from "framer-motion";
import TopBar from "@/components/layout/TopBar";
import { useRouter } from "next/navigation";
import { EXERCISES, BODY_AREAS, AREA_COLORS } from "@/lib/exercises";

const AREA_LABELS: Record<string, string> = {
  neck: "Neck", shoulder: "Shoulder", hip: "Hip & Lower Limb",
};

export default function LearnPage() {
  const router = useRouter();
  const [filter, setFilter] = useState<string>("all");

  const visible = filter === "all"
    ? EXERCISES
    : EXERCISES.filter((e) => e.body_area === filter);

  return (
    <div className="flex-1 overflow-y-auto">
      <TopBar title="Learn" />

      <div className="px-8 py-7 max-w-[1100px]">
        <div className="mb-7">
          <h1 className="page-title mb-1">Learn the movements</h1>
          <p className="text-[13px] text-white/45">
            Watch how each exercise is done correctly before starting your session.
          </p>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-2 mb-7">
          {[{ key: "all", label: "All exercises" },
            ...BODY_AREAS.map((a) => ({ key: a.key, label: a.label }))
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`px-4 py-1.5 rounded-full text-[12px] font-medium transition-all
                          cursor-pointer border-0 ${
                filter === key
                  ? "bg-brand-purple text-white"
                  : "bg-white/6 text-white/45 hover:text-white hover:bg-white/10"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Video grid */}
        <div className="grid grid-cols-3 gap-5">
          {visible.map((ex, i) => {
            const area  = BODY_AREAS.find((a) => a.key === ex.body_area);
            const colors = AREA_COLORS[area?.color ?? "purple"];

            return (
              <motion.div
                key={ex.key}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
                className="card overflow-hidden hover:-translate-y-1 transition-transform cursor-pointer group"
                onClick={() => router.push(`/app/session/${ex.key}`)}
              >
                {/* Thumbnail */}
                <div className="aspect-video bg-bg flex items-center justify-center
                                relative overflow-hidden">
                  {/* Gradient bg per area */}
                  <div
                    className="absolute inset-0 opacity-30"
                    style={{
                      background: `radial-gradient(circle at 30% 50%, ${colors.text}20, transparent 70%)`
                    }}
                  />
                  {/* Play button */}
                  <div className="w-11 h-11 rounded-full flex items-center justify-center
                                  bg-brand-purple/80 group-hover:bg-brand-purple z-10
                                  transition-colors">
                    <Play size={18} className="text-white ml-0.5" />
                  </div>
                  {/* Emoji */}
                  <span className="absolute bottom-3 right-3 text-[24px] opacity-40">
                    {ex.emoji}
                  </span>
                  {/* Duration */}
                  <span className="absolute bottom-2.5 left-3 text-[10px] bg-black/60
                                   px-1.5 py-0.5 rounded text-white/80">
                    {ex.video_duration}
                  </span>
                </div>

                {/* Info */}
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <p className="text-[13px] font-medium leading-snug">{ex.name}</p>
                    <span
                      className="text-[10px] px-1.5 py-0.5 rounded-full flex-shrink-0 mt-0.5"
                      style={{ background: colors.tag, color: colors.text }}
                    >
                      {AREA_LABELS[ex.body_area]}
                    </span>
                  </div>
                  <p className="text-[11px] text-white/35 leading-relaxed line-clamp-2">
                    {ex.description}
                  </p>
                  <div className="flex flex-wrap gap-1 mt-3">
                    {ex.clinical_tags.slice(0, 2).map((t) => (
                      <span key={t} className="text-[10px] px-2 py-0.5 rounded-full
                                               bg-white/6 text-white/35">
                        {t}
                      </span>
                    ))}
                    <span className="text-[10px] px-2 py-0.5 rounded-full
                                     bg-white/6 text-white/35 capitalize">
                      {ex.difficulty}
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
