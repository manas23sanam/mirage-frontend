"use client";

interface FormScoreRingProps {
  score: number;
  size?: number;
  strokeWidth?: number;
}

export default function FormScoreRing({
  score,
  size = 72,
  strokeWidth = 5.5,
}: FormScoreRingProps) {
  const radius      = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset      = circumference - (score / 100) * circumference;

  const color =
    score >= 85 ? "#22c55e" :
    score >= 65 ? "#7c5ff5" :
                  "#f59e0b";

  const label =
    score >= 90 ? "Excellent" :
    score >= 80 ? "Good form" :
    score >= 65 ? "Getting there" :
                  "Needs work";

  return (
    <div className="flex items-center gap-4">
      <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          style={{ transform: "rotate(-90deg)" }}
        >
          {/* Track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth={strokeWidth}
          />
          {/* Progress */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: "stroke-dashoffset 0.4s ease, stroke 0.3s" }}
          />
        </svg>
        {/* Score number */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-display text-xl font-bold" style={{ color }}>
            {Math.round(score)}
          </span>
        </div>
      </div>

      <div>
        <p className="text-[14px] font-medium mb-1">{label}</p>
        <p className="text-[12px] text-white/35 leading-snug">
          Live form analysis<br />from depth sensor
        </p>
      </div>
    </div>
  );
}
