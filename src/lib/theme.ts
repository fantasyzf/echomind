export interface ThemeColors {
  bg: string;
  cardBg: string;
  cardBorder: string;
  textPrimary: string;
  textSecondary: string;
  accent: string;
  accentLight: string;
  accentText: string;
}

type EmotionGroup = "calm" | "low" | "stress";

const themes: Record<EmotionGroup, ThemeColors> = {
  stress: {
    bg: "#0f172a",
    cardBg: "rgba(30,41,59,0.85)",
    cardBorder: "rgba(99,102,241,0.25)",
    textPrimary: "#e2e8f0",
    textSecondary: "#94a3b8",
    accent: "#6366f1",
    accentLight: "rgba(99,102,241,0.12)",
    accentText: "#818cf8",
  },
  low: {
    bg: "#f5f0eb",
    cardBg: "rgba(255,255,255,0.8)",
    cardBorder: "rgba(168,162,158,0.25)",
    textPrimary: "#44403c",
    textSecondary: "#78716c",
    accent: "#d97706",
    accentLight: "rgba(217,119,6,0.1)",
    accentText: "#b45309",
  },
  calm: {
    bg: "#ecfdf5",
    cardBg: "rgba(255,255,255,0.8)",
    cardBorder: "rgba(16,185,129,0.2)",
    textPrimary: "#134e4a",
    textSecondary: "#5eead4",
    accent: "#10b981",
    accentLight: "rgba(16,185,129,0.1)",
    accentText: "#047857",
  },
};

const emotionGroupMap: Record<string, EmotionGroup> = {
  焦虑: "stress",
  愤怒: "stress",
  疲惫: "stress",
  迷茫: "stress",
  低落: "low",
  孤独: "low",
  平静: "calm",
  开心: "calm",
  感激: "calm",
  期待: "calm",
};

export function getTheme(emotion: string): ThemeColors {
  const group = emotionGroupMap[emotion] ?? "calm";
  return themes[group];
}
