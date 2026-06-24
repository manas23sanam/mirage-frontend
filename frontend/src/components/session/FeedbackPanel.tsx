"use client";
import { CheckCircle, AlertTriangle, Info } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

type FeedbackType = "good" | "warn" | "info";

function classify(msg: string): FeedbackType {
  const lower = msg.toLowerCase();
  if (lower.includes("✓") || lower.includes("perfect") || lower.includes("good") ||
      lower.includes("great") || lower.includes("correct"))
    return "good";
  if (lower.includes("keep") || lower.includes("tip") || lower.includes("aim") ||
      lower.includes("hold") || lower.includes("try"))
    return "info";
  return "warn";
}

const STYLES: Record<FeedbackType, {
  bg: string; border: string; text: string; Icon: typeof CheckCircle;
}> = {
  good: {
    bg: "rgba(34,197,94,0.07)", border: "rgba(34,197,94,0.2)",
    text: "#4ade80", Icon: CheckCircle,
  },
  warn: {
    bg: "rgba(245,158,11,0.07)", border: "rgba(245,158,11,0.2)",
    text: "#fbbf24", Icon: AlertTriangle,
  },
  info: {
    bg: "rgba(124,95,245,0.07)", border: "rgba(124,95,245,0.2)",
    text: "#a78bfa", Icon: Info,
  },
};

interface FeedbackPanelProps {
  items: string[];
}

export default function FeedbackPanel({ items }: FeedbackPanelProps) {
  return (
    <div>
      <p className="section-label mb-2.5">Live feedback</p>
      <div className="flex flex-col gap-1.5">
        <AnimatePresence mode="popLayout">
          {items.length === 0 && (
            <motion.p
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-[12px] text-white/25 italic py-2"
            >
              Waiting for movement…
            </motion.p>
          )}
          {items.map((msg, i) => {
            const type = classify(msg);
            const { bg, border, text, Icon } = STYLES[type];
            return (
              <motion.div
                key={msg + i}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 8 }}
                transition={{ duration: 0.18 }}
                className="flex items-start gap-2 px-3 py-2 rounded-lg text-[12px]
                           leading-relaxed"
                style={{ background: bg, border: `0.5px solid ${border}`, color: text }}
              >
                <Icon size={13} className="flex-shrink-0 mt-0.5" />
                {msg}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
