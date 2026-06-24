"use client";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, Cell,
} from "recharts";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const DEMO_DATA = [
  { day: "Mon", reps: 36 },
  { day: "Tue", reps: 24 },
  { day: "Wed", reps: 48 },
  { day: "Thu", reps: 0  },
  { day: "Fri", reps: 42 },
  { day: "Sat", reps: 30 },
  { day: "Sun", reps: 0  },
];

interface WeekChartProps {
  data?: Record<string, number>;
  todayLabel?: string;
}

interface TooltipPayload {
  value: number;
}

const CustomTooltip = ({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: TooltipPayload[];
  label?: string;
}) => {
  if (active && payload?.length) {
    return (
      <div className="bg-bg-2 border border-border rounded-lg px-3 py-2 text-[12px]">
        <p className="text-white/40 mb-0.5">{label}</p>
        <p className="font-medium text-brand-purple-lt">{payload[0].value} reps</p>
      </div>
    );
  }
  return null;
};

export default function WeekChart({ data, todayLabel = "Sat" }: WeekChartProps) {
  const chartData = data
    ? DAYS.map((day) => ({ day, reps: data[day] ?? 0 }))
    : DEMO_DATA;

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display text-[15px] font-semibold">This week</h3>
        <span className="text-[12px] text-brand-purple-lt cursor-pointer">Full history →</span>
      </div>

      <ResponsiveContainer width="100%" height={100}>
        <BarChart data={chartData} barSize={20}>
          <XAxis
            dataKey="day"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "rgba(255,255,255,0.28)", fontSize: 11 }}
          />
          <YAxis hide />
          <Tooltip
            content={<CustomTooltip />}
            cursor={{ fill: "rgba(255,255,255,0.03)" }}
          />
          <Bar dataKey="reps" radius={[4, 4, 0, 0]}>
            {chartData.map((entry) => (
              <Cell
                key={entry.day}
                fill={
                  entry.day === todayLabel
                    ? "#a78bfa"
                    : entry.reps === 0
                    ? "rgba(255,255,255,0.05)"
                    : "#7c5ff5"
                }
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
