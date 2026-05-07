"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import EmotionChart from "@/components/EmotionChart";
import { getTheme } from "@/lib/theme";
import type { EmotionRecord } from "@/lib/db";

export default function ReportPage() {
  const [records, setRecords] = useState<EmotionRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/records")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setRecords(data);
      })
      .finally(() => setLoading(false));
  }, []);

  const latestEmotion = records[0]?.emotion ?? "平静";
  const theme = getTheme(latestEmotion);

  const avgPressure =
    records.length > 0
      ? (records.reduce((sum, r) => sum + r.pressure_level, 0) / records.length).toFixed(1)
      : "--";

  const emotionCount: Record<string, number> = {};
  records.forEach((r) => {
    emotionCount[r.emotion] = (emotionCount[r.emotion] ?? 0) + 1;
  });
  const topEmotion = Object.entries(emotionCount).sort((a, b) => b[1] - a[1])[0];

  return (
    <div className="relative flex min-h-screen flex-col items-center px-4 py-6 sm:py-8 overflow-hidden">
      <motion.div
        className="absolute inset-0 -z-10"
        animate={{ backgroundColor: theme.bg }}
        transition={{ duration: 0.8, ease: "easeInOut" }}
      />

      <div className="w-full max-w-2xl">
        <motion.h1
          className="text-xl sm:text-2xl font-bold mb-6"
          animate={{ color: theme.textPrimary }}
          transition={{ duration: 0.8 }}
        >
          情绪周报
        </motion.h1>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <svg className="animate-spin w-6 h-6" style={{ color: theme.accent }} viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25" />
              <path d="M4 12a8 8 0 0 1 15.93-1" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
            </svg>
          </div>
        ) : (
          <>
            {/* Stats cards */}
            <div className="grid grid-cols-3 gap-2 sm:gap-3 mb-6">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="rounded-xl backdrop-blur p-3 sm:p-4 text-center"
                style={{
                  backgroundColor: theme.cardBg,
                  borderColor: theme.cardBorder,
                  borderWidth: 1,
                }}
              >
                <p className="text-xl sm:text-2xl font-bold" style={{ color: theme.accent }}>
                  {records.length}
                </p>
                <p className="text-[10px] sm:text-xs mt-1" style={{ color: theme.textSecondary }}>
                  记录数
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="rounded-xl backdrop-blur p-3 sm:p-4 text-center"
                style={{
                  backgroundColor: theme.cardBg,
                  borderColor: theme.cardBorder,
                  borderWidth: 1,
                }}
              >
                <p className="text-xl sm:text-2xl font-bold" style={{ color: theme.textPrimary }}>
                  {avgPressure}
                </p>
                <p className="text-[10px] sm:text-xs mt-1" style={{ color: theme.textSecondary }}>
                  均压
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="rounded-xl backdrop-blur p-3 sm:p-4 text-center"
                style={{
                  backgroundColor: theme.cardBg,
                  borderColor: theme.cardBorder,
                  borderWidth: 1,
                }}
              >
                <p className="text-xl sm:text-2xl font-bold" style={{ color: theme.textPrimary }}>
                  {topEmotion ? `${topEmotion[0]}` : "--"}
                </p>
                <p className="text-[10px] sm:text-xs mt-1" style={{ color: theme.textSecondary }}>
                  高频情绪
                </p>
              </motion.div>
            </div>

            {/* Chart */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="rounded-2xl backdrop-blur p-4 sm:p-6"
              style={{
                backgroundColor: theme.cardBg,
                borderColor: theme.cardBorder,
                borderWidth: 1,
              }}
            >
              <h2
                className="text-sm font-medium uppercase tracking-wide mb-4"
                style={{ color: theme.textSecondary }}
              >
                压力波动趋势
              </h2>
              <EmotionChart records={records} />
            </motion.div>
          </>
        )}
      </div>
    </div>
  );
}
