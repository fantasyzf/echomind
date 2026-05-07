"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import InputPanel from "@/components/InputPanel";
import { getTheme } from "@/lib/theme";
import type { EmotionResult } from "@/types/emotion";
import type { TherapyResult } from "@/types/therapy";
import type { EmotionRecord } from "@/lib/db";

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [emotion, setEmotion] = useState<EmotionResult | null>(null);
  const [therapy, setTherapy] = useState<TherapyResult | null>(null);
  const [streamingText, setStreamingText] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<EmotionRecord[]>([]);
  const abortRef = useRef<AbortController | null>(null);
  const inputTextRef = useRef("");

  const theme = emotion ? getTheme(emotion.emotion) : getTheme("平静");

  const fetchHistory = useCallback(async () => {
    try {
      const res = await fetch("/api/records");
      if (res.ok) setHistory(await res.json());
    } catch {
      // 静默失败，不影响主流程
    }
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const handleSubmit = async (text: string) => {
    setLoading(true);
    setError(null);
    setEmotion(null);
    setTherapy(null);
    setStreamingText("");
    inputTextRef.current = text;

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      if (!res.ok) throw new Error("分析失败");
      const emotionData: EmotionResult = await res.json();
      setEmotion(emotionData);
      setLoading(false);

      setIsStreaming(true);
      const controller = new AbortController();
      abortRef.current = controller;

      const therapyRes = await fetch("/api/therapy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ emotion: emotionData }),
        signal: controller.signal,
      });
      if (!therapyRes.ok) throw new Error("疗愈请求失败");

      const reader = therapyRes.body?.getReader();
      if (!reader) throw new Error("无法读取流");

      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const data = JSON.parse(line.slice(6));
          if (data.type === "delta") {
            setStreamingText((prev) => prev + data.content);
          } else if (data.type === "done") {
            const therapyResult: TherapyResult = {
              strategy: data.strategy,
              quick_action: data.quick_action,
            };
            setTherapy(therapyResult);

            // Save to Supabase
            fetch("/api/records", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                inputText: text,
                emotion: emotionData,
                therapy: therapyResult,
              }),
            })
              .then(() => fetchHistory())
              .catch(() => {});
          } else if (data.type === "error") {
            setError(data.message);
          }
        }
      }
    } catch (e) {
      if ((e as Error).name !== "AbortError") {
        setError("请求失败，请稍后重试");
      }
    } finally {
      setLoading(false);
      setIsStreaming(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center px-4 py-6 sm:py-8 overflow-hidden">
      <motion.div
        className="absolute inset-0 -z-10"
        animate={{ backgroundColor: theme.bg }}
        transition={{ duration: 0.8, ease: "easeInOut" }}
      />

      <div className="w-full max-w-2xl flex flex-col items-center">
        <motion.div className="mb-6 sm:mb-10 text-center" layout>
          <motion.h1
            className="text-3xl sm:text-4xl font-bold tracking-tight"
            animate={{ color: theme.textPrimary }}
            transition={{ duration: 0.8, ease: "easeInOut" }}
          >
            EchoMind
          </motion.h1>
          <motion.p
            className="mt-2"
            animate={{ color: theme.textSecondary }}
            transition={{ duration: 0.8, ease: "easeInOut" }}
          >
            基于多维情绪解析的 AI 疗愈手账
          </motion.p>
        </motion.div>

        <InputPanel
          onSubmit={handleSubmit}
          isLoading={loading}
          accent={theme.accent}
          cardBg={theme.cardBg}
          cardBorder={theme.cardBorder}
          textPrimary={theme.textPrimary}
          textSecondary={theme.textSecondary}
        />

        {error && (
          <motion.p
            className="mt-6 text-red-400 text-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {error}
          </motion.p>
        )}

        <AnimatePresence mode="wait">
          {emotion && (
            <motion.div
              key="emotion-card"
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="mt-8 w-full rounded-2xl backdrop-blur p-6 space-y-3"
              style={{
                backgroundColor: theme.cardBg,
                borderColor: theme.cardBorder,
                borderWidth: 1,
              }}
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{emotionIcon(emotion.emotion)}</span>
                <span className="text-xl font-semibold" style={{ color: theme.textPrimary }}>
                  {emotion.emotion}
                </span>
                <span className="ml-auto text-sm" style={{ color: theme.textSecondary }}>
                  压力 {emotion.pressure_level}/10
                </span>
              </div>
              <div className="flex gap-1.5">
                {Array.from({ length: 10 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-2 flex-1 rounded-full transition-colors duration-500"
                    style={{
                      backgroundColor:
                        i < emotion.pressure_level ? theme.accent : "rgba(128,128,128,0.15)",
                    }}
                  />
                ))}
              </div>
              <p className="leading-relaxed" style={{ color: theme.textSecondary }}>
                {emotion.summary}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {(streamingText || therapy) && (
            <motion.div
              key="therapy-card"
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="mt-6 w-full rounded-2xl backdrop-blur p-6 space-y-4"
              style={{
                backgroundColor: theme.cardBg,
                borderColor: theme.cardBorder,
                borderWidth: 1,
              }}
            >
              <h3
                className="text-sm font-medium uppercase tracking-wide"
                style={{ color: theme.textSecondary }}
              >
                CBT 疗愈建议
              </h3>

              <div
                className="leading-relaxed whitespace-pre-wrap"
                style={{ color: theme.textPrimary }}
              >
                {streamingText || therapy?.strategy}
                {isStreaming && (
                  <motion.span
                    className="inline-block w-0.5 h-5 ml-0.5 align-text-bottom"
                    style={{ backgroundColor: theme.accent }}
                    animate={{ opacity: [0, 1] }}
                    transition={{ duration: 0.6, repeat: Infinity, repeatType: "reverse" }}
                  />
                )}
              </div>

              {therapy?.quick_action && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                  className="rounded-xl p-4 border"
                  style={{
                    backgroundColor: theme.accentLight,
                    borderColor: theme.accent,
                  }}
                >
                  <span
                    className="text-xs font-medium uppercase tracking-wide"
                    style={{ color: theme.accent }}
                  >
                    今日小任务
                  </span>
                  <p className="mt-1 font-medium" style={{ color: theme.accentText }}>
                    {therapy.quick_action}
                  </p>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {history.length > 0 && (
          <motion.div
            layout
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="mt-10 w-full"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium uppercase tracking-wide" style={{ color: theme.textSecondary }}>
                最近记录
              </span>
              <a
                href="/history"
                className="text-xs hover:opacity-70 transition-opacity"
                style={{ color: theme.accent }}
              >
                查看全部 →
              </a>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {history.slice(0, 3).map((record) => (
                <div
                  key={record.id}
                  className="shrink-0 rounded-xl backdrop-blur px-3 py-2.5 flex items-center gap-2"
                  style={{
                    backgroundColor: theme.cardBg,
                    borderColor: theme.cardBorder,
                    borderWidth: 1,
                  }}
                >
                  <span className="text-base">{emotionIcon(record.emotion)}</span>
                  <div>
                    <span className="text-xs font-medium" style={{ color: theme.textPrimary }}>
                      {record.emotion}
                    </span>
                    <span className="text-[10px] ml-1.5" style={{ color: theme.textSecondary }}>
                      {new Date(record.created_at).toLocaleDateString("zh-CN", {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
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
