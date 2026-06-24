"use client";

interface SkeletonCanvasProps {
  angles: Record<string, number>;
  isLive: boolean;
}

// Static demo skeleton when not live — stylised for the UI
function StaticSkeleton({ color = "#7c5ff5" }: { color?: string }) {
  return (
    <svg width="140" height="240" viewBox="0 0 140 240" opacity={0.22}>
      {/* Head */}
      <circle cx="70" cy="24" r="16" fill={color} />
      {/* Spine */}
      <line x1="70" y1="40" x2="70" y2="120" stroke={color} strokeWidth="3" />
      {/* Arms */}
      <line x1="70" y1="60" x2="30" y2="95" stroke="#a78bfa" strokeWidth="2.5" />
      <line x1="70" y1="60" x2="110" y2="95" stroke="#a78bfa" strokeWidth="2.5" />
      <line x1="30" y1="95" x2="22" y2="130" stroke="#a78bfa" strokeWidth="2" />
      <line x1="110" y1="95" x2="118" y2="130" stroke="#a78bfa" strokeWidth="2" />
      {/* Hips */}
      <line x1="70" y1="120" x2="48" y2="175" stroke={color} strokeWidth="3" />
      <line x1="70" y1="120" x2="92" y2="175" stroke={color} strokeWidth="3" />
      {/* Lower legs */}
      <line x1="48" y1="175" x2="44" y2="228" stroke={color} strokeWidth="2.5" />
      <line x1="92" y1="175" x2="96" y2="228" stroke={color} strokeWidth="2.5" />
      {/* Joints */}
      {[[48,175],[92,175],[70,120],[30,95],[110,95]].map(([x,y],i) => (
        <circle key={i} cx={x} cy={y} r={4.5} fill="#4ade80" opacity={0.7} />
      ))}
    </svg>
  );
}

// Knee angle arc annotation
function AngleAnnotation({
  angle, x, y,
}: { angle: number; x: number; y: number }) {
  const color =
    angle >= 130 && angle <= 160 ? "#4ade80" :
    angle < 130                  ? "#f59e0b" : "#a78bfa";

  return (
    <g>
      <path
        d={`M ${x-14} ${y-8} A 16 16 0 0 1 ${x+4} ${y+10}`}
        stroke={color}
        strokeWidth="1.5"
        fill="none"
        opacity={0.9}
      />
      <text x={x - 22} y={y + 22} fill={color} fontSize="9" opacity={0.9}>
        {angle}°
      </text>
    </g>
  );
}

export default function SkeletonCanvas({ angles, isLive }: SkeletonCanvasProps) {
  const kneeAngle = angles?.left_knee ?? angles?.knee_angle;

  return (
    <div className="w-full aspect-[4/3] bg-[#090910] flex items-center justify-center
                    relative overflow-hidden">
      {/* Depth camera badge */}
      <div className="absolute top-3 left-3 bg-brand-purple/20 border border-brand-purple/35
                      rounded-md px-2.5 py-1 text-[11px] text-brand-purple-lt z-10">
        Intel D435 · {isLive ? "tracking" : "standby"}
      </div>

      {/* Live indicator */}
      {isLive && (
        <div className="absolute top-3 right-3 flex items-center gap-1.5 text-[11px]
                        text-green-400 z-10">
          <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse-slow" />
          Live
        </div>
      )}

      {/* Skeleton */}
      <svg width="100%" height="100%" viewBox="0 0 340 260" className="absolute inset-0">
        <StaticSkeleton />

        {/* Angle annotation overlay when we have live data */}
        {kneeAngle && (
          <AngleAnnotation angle={Math.round(kneeAngle)} x={48} y={175} />
        )}
      </svg>

      {/* Placeholder text when no camera */}
      {!isLive && (
        <p className="text-[12px] text-white/20 text-center z-10">
          Connect depth camera to start tracking
        </p>
      )}
    </div>
  );
}
