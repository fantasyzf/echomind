"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import EmotionChart from "@/components/EmotionChart";
import { getTheme } from "@/lib/theme";
import type { EmotionRecord } from "@/lib/db";

export default function HistoryPage() {
  const [records, setRecords] = useState<EmotionRecord[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/records?limit=100")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setRecords(data);
      })
      .finally(() => setLoading(false));
  }, []);

  const latestEmotion = records[0]?.emotion ?? "平静";
  const theme = getTheme(latestEmotion);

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
          历史记录
        </motion.h1>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <svg className="animate-spin w-6 h-6" style={{ color: theme.accent }} viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25" />
              <path d="M4 12a8 8 0 0 1 15.93-1" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
            </svg>
          </div>
        ) : records.length === 0 ? (
          <div
            className="rounded-2xl backdrop-blur p-12 text-center"
            style={{
              backgroundColor: theme.cardBg,
              borderColor: theme.cardBorder,
              borderWidth: 1,
            }}
          >
            <p className="text-3xl mb-3">📝</p>
            <p className="text-sm" style={{ color: theme.textSecondary }}>
              还没有记录，去首页写下你的第一条情绪吧
            </p>
          </div>
        ) : (
          <>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl backdrop-blur p-4 sm:p-6 mb-6"
              style={{
                backgroundColor: theme.cardBg,
                borderColor: theme.cardBorder,
                borderWidth: 1,
              }}
            >
              <h2
                className="text-xs sm:text-sm font-medium uppercase tracking-wide mb-3"
                style={{ color: theme.textSecondary }}
              >
                压力趋势
              </h2>
              <EmotionChart records={records} height={220} />
            </motion.div>

            <div className="space-y-3">
              <AnimatePresence>
                {records.map((record, i) => {
                  const isExpanded = expandedId === record.id;
                  return (
                    <motion.div
                      key={record.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.03, duration: 0.3 }}
                      className="rounded-xl backdrop-blur overflow-hidden cursor-pointer"
                      style={{
                        backgroundColor: theme.cardBg,
                        borderColor: theme.cardBorder,
                        borderWidth: 1,
                      }}
                      onClick={() => setExpandedId(isExpanded ? null : record.id)}
                    >
                      {/* Collapsed row */}
                      <div className="flex items-center gap-3 p-3 sm:p-4">
                        <span className="text-lg shrink-0">{emotionIcon(record.emotion)}</span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-sm" style={{ color: theme.textPrimary }}>
                              {record.emotion}
                            </span>
                            <span className="text-xs" style={{ color: theme.textSecondary }}>
                              压力 {record.pressure_level}/10
                            </span>
                          </div>
                          <p
                            className="text-xs mt-0.5 truncate"
                            style={{ color: theme.textSecondary }}
                          >
                            {record.summary}
                          </p>
                        </div>
                        <span className="text-xs shrink-0" style={{ color: theme.textSecondary }}>
                          {new Date(record.created_at).toLocaleDateString("zh-CN", {
                            month: "short",
                            day: "numeric",
                          })}
                        </span>
                        <motion.svg
                          className="w-4 h-4 shrink-0"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2}
                          style={{ color: theme.textSecondary }}
                          animate={{ rotate: isExpanded ? 180 : 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                        </motion.svg>
                      </div>

                      {/* Pressure mini-bar */}
                      <div className="flex gap-1 px-3 sm:px-4 pb-1">
                        {Array.from({ length: 10 }).map((_, i) => (
                          <div
                            key={i}
                            className="h-1 flex-1 rounded-full"
                            style={{
                              backgroundColor:
                                i < record.pressure_level ? theme.accent : "rgba(128,128,128,0.12)",
                            }}
                          />
                        ))}
                      </div>

                      {/* Expanded detail */}
                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.25 }}
                            className="overflow-hidden"
                          >
                            <div className="px-3 sm:px-4 pb-4 space-y-3">
                              {/* Original input */}
                              <div
                                className="rounded-lg p-3 text-sm"
                                style={{
                                  backgroundColor: theme.accentLight,
                                  color: theme.textPrimary,
                                }}
                              >
                                <span className="text-xs opacity-60">原文</span>
                                <p className="mt-1">{record.input_text}</p>
                              </div>

                              {/* Strategy */}
                              <p className="text-sm leading-relaxed" style={{ color: theme.textPrimary }}>
                                {record.strategy}
                              </p>

                              {/* Quick action */}
                              {record.quick_action && (
                                <div
                                  className="rounded-lg p-3 text-sm font-medium"
                                  style={{
                                    backgroundColor: theme.accentLight,
                                    color: theme.accentText,
                                  }}
                                >
                                  💨 {record.quick_action}
                                </div>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function emotionIcon(emotion: string): string {
  const map: Record<string, string> = {
    平静: "😌", 开心: "😊", 焦虑: "😰", 低落: "😢",
    愤怒: "😤", 疲惫: "😩", 迷茫: "😶‍🌫️", 感激: "🥹",
    期待: "🤩", 孤独: "🫥",
  };
  return map[emotion] ?? "💬";
}
