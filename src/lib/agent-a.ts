import OpenAI from "openai";
import type { EmotionResult } from "@/types/emotion";

const SYSTEM_PROMPT = `你是一个专业的心理咨询师，擅长情绪分析。
请分析用户输入的文字，输出一个 JSON 对象，不要包含任何其他文字或 Markdown。

JSON 格式：
{
  "emotion": "主情绪标签，从以下词中选择或自行判断最贴切的：平静、开心、焦虑、低落、愤怒、疲惫、迷茫、感激、期待、孤独",
  "pressure_level": 压力等级 1-10 的整数,
  "summary": "一句话情绪摘要，共情、温和，不超过40字"
}`;

function getClient() {
  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) throw new Error("DEEPSEEK_API_KEY not set");
  return new OpenAI({ apiKey, baseURL: "https://api.deepseek.com" });
}

export async function analyzeEmotion(text: string): Promise<EmotionResult> {
  const client = getClient();

  const response = await client.chat.completions.create({
    model: "deepseek-chat",
    max_tokens: 256,
    temperature: 0.3,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: text },
    ],
  });

  const content = response.choices[0]?.message?.content;
  if (!content) throw new Error("Empty response");

  const json = JSON.parse(content) as EmotionResult;

  if (
    typeof json.emotion !== "string" ||
    typeof json.pressure_level !== "number" ||
    typeof json.summary !== "string"
  ) {
    throw new Error("Invalid response format");
  }

  return json;
}
