"use client";

import { useState, useRef, useCallback } from "react";

interface InputPanelProps {
  onSubmit: (text: string) => void;
  isLoading?: boolean;
  accent?: string;
  cardBg?: string;
  cardBorder?: string;
  textPrimary?: string;
  textSecondary?: string;
}

export default function InputPanel({
  onSubmit,
  isLoading = false,
  accent = "#3b82f6",
  cardBg = "rgba(255,255,255,0.8)",
  cardBorder = "rgba(128,128,128,0.15)",
  textPrimary = "#1f2937",
  textSecondary = "#9ca3af",
}: InputPanelProps) {
  const [text, setText] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  const isSpeechSupported =
    typeof window !== "undefined" &&
    (window.SpeechRecognition !== undefined || window.webkitSpeechRecognition !== undefined);

  const startRecording = useCallback(() => {
    const SpeechRecognition = window.SpeechRecognition ?? window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "zh-CN";

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const transcript = Array.from(event.results)
        .map((r) => r[0].transcript)
        .join("");
      setText(transcript);
    };

    recognition.onerror = () => setIsRecording(false);
    recognition.onend = () => setIsRecording(false);

    recognitionRef.current = recognition;
    recognition.start();
    setIsRecording(true);
  }, []);

  const stopRecording = useCallback(() => {
    recognitionRef.current?.stop();
    setIsRecording(false);
  }, []);

  const handleSubmit = () => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;
    onSubmit(trimmed);
    setText("");
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-4">
      <div className="relative">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSubmit();
            }
          }}
          placeholder="写下此刻的感受，或按下麦克风说出你的心声…"
          rows={5}
          disabled={isLoading}
          className="w-full resize-none rounded-2xl p-5 text-base placeholder:text-gray-400
                     focus:outline-none focus:ring-2 disabled:opacity-50 transition-all"
          style={{
            backgroundColor: cardBg,
            borderColor: cardBorder,
            borderWidth: 1,
            color: textPrimary,
            // ring color set via CSS custom property
            "--tw-ring-color": accent,
          } as React.CSSProperties}
        />
      </div>

      <div className="flex items-center gap-3">
        {isSpeechSupported && (
          <button
            type="button"
            onClick={isRecording ? stopRecording : startRecording}
            className="relative flex items-center justify-center w-12 h-12 rounded-full transition-all"
            style={{
              backgroundColor: isRecording ? "#ef4444" : cardBg,
              borderColor: isRecording ? "transparent" : cardBorder,
              borderWidth: isRecording ? 0 : 1,
              color: isRecording ? "#fff" : textSecondary,
              boxShadow: isRecording ? "0 4px 12px rgba(239,68,68,0.3)" : "none",
            }}
            aria-label={isRecording ? "停止录音" : "开始录音"}
          >
            {isRecording ? (
              <>
                <span className="absolute inset-0 rounded-full animate-ping bg-red-400/40" />
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <rect x="6" y="6" width="12" height="12" rx="1" />
                </svg>
              </>
            ) : (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round"
                  d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3Z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 10v2a7 7 0 0 1-14 0v-2" />
                <line x1="12" y1="19" x2="12" y2="23" />
                <line x1="8" y1="23" x2="16" y2="23" />
              </svg>
            )}
          </button>
        )}

        <button
          type="button"
          onClick={handleSubmit}
          disabled={!text.trim() || isLoading}
          className="flex-1 rounded-2xl py-3.5 text-white font-medium text-base
                     disabled:opacity-40 disabled:cursor-not-allowed
                     transition-all active:scale-[0.98]"
          style={{ backgroundColor: accent }}
        >
          {isLoading ? (
            <span className="inline-flex items-center gap-2">
              <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25" />
                <path d="M4 12a8 8 0 0 1 15.93-1" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
              </svg>
              分析中…
            </span>
          ) : (
            "发送"
          )}
        </button>
      </div>
    </div>
  );
}
