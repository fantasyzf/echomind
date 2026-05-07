import { getSupabase } from "@/lib/supabase";
import type { EmotionResult } from "@/types/emotion";
import type { TherapyResult } from "@/types/therapy";

export interface EmotionRecord {
  id: string;
  created_at: string;
  input_text: string;
  emotion: string;
  pressure_level: number;
  summary: string;
  strategy: string;
  quick_action: string;
}

interface SaveInput {
  inputText: string;
  emotion: EmotionResult;
  therapy: TherapyResult;
}

export async function saveRecord(input: SaveInput): Promise<EmotionRecord> {
  const supabase = getSupabase();

  const { data, error } = await supabase
    .from("emotion_records")
    .insert({
      input_text: input.inputText,
      emotion: input.emotion.emotion,
      pressure_level: input.emotion.pressure_level,
      summary: input.emotion.summary,
      strategy: input.therapy.strategy,
      quick_action: input.therapy.quick_action,
    })
    .select()
    .single();

  if (error) throw new Error(`保存失败: ${error.message}`);
  return data as EmotionRecord;
}

export async function getHistory(
  limit = 20,
): Promise<EmotionRecord[]> {
  const supabase = getSupabase();

  const { data, error } = await supabase
    .from("emotion_records")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw new Error(`查询失败: ${error.message}`);
  return data as EmotionRecord[];
}
