"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
} from "recharts";
import type { EmotionRecord } from "@/lib/db";

interface EmotionChartProps {
  records: EmotionRecord[];
  height?: number;
}

interface ChartPoint {
  date: string;
  fullDate: string;
  pressure_level: number;
  emotion: string;
}

export default function EmotionChart({ records, height = 320 }: EmotionChartProps) {
  const data: ChartPoint[] = [...records]
    .reverse()
    .map((r) => ({
      date: new Date(r.created_at).toLocaleDateString("zh-CN", {
        month: "short",
        day: "numeric",
      }),
      fullDate: new Date(r.created_at).toLocaleDateString("zh-CN", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
      pressure_level: r.pressure_level,
      emotion: r.emotion,
    }));

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 sm:h-64 text-gray-400 text-sm">
        暂无数据，开始记录你的第一条情绪吧
      </div>
    );
  }

  return (
    <div className="w-full">
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <defs>
            <linearGradient id="pressureGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6366f1" stopOpacity={0.3} />
              <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="rgba(128,128,128,0.15)"
            vertical={false}
          />
          <XAxis
            dataKey="date"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fill: "#94a3b8" }}
            dy={6}
          />
          <YAxis
            domain={[0, 10]}
            ticks={[0, 2, 4, 6, 8, 10]}
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fill: "#94a3b8" }}
            dx={-4}
            width={24}
          />
          <Tooltip
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const point = payload[0].payload as ChartPoint;
              return (
                <div className="rounded-xl bg-white/95 backdrop-blur border border-gray-200 px-3 py-2 shadow-lg">
                  <p className="text-xs text-gray-400">{point.fullDate}</p>
                  <p className="text-sm font-medium text-gray-800">
                    {point.emotion} · 压力 {point.pressure_level}/10
                  </p>
                </div>
              );
            }}
          />
          <Area
            type="monotone"
            dataKey="pressure_level"
            fill="url(#pressureGradient)"
            stroke="none"
          />
          <Line
            type="monotone"
            dataKey="pressure_level"
            stroke="#6366f1"
            strokeWidth={2.5}
            dot={{
              r: 4,
              fill: "#fff",
              stroke: "#6366f1",
              strokeWidth: 2,
            }}
            activeDot={{
              r: 6,
              fill: "#6366f1",
              stroke: "#fff",
              strokeWidth: 3,
            }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
