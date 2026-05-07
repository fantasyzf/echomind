import OpenAI from "openai";
import type { EmotionResult } from "@/types/emotion";
import type { TherapyResult } from "@/types/therapy";

function buildPrompt(result: EmotionResult): string {
  return `用户当前的情绪状态：
- 主情绪：${result.emotion}
- 压力等级：${result.pressure_level}/10
- 摘要：${result.summary}

请以专业心理咨询师的身份，参考 CBT（认知行为疗法）风格，给出简短、有温度的疗愈回应。

严格按以下格式输出，不要包含任何其他文字：

[STRATEGY]
用 2-3 句话引导用户觉察和调整认知，语气温和、共情，像朋友聊天一样自然。
[/STRATEGY]
[QUICK_ACTION]
一句具体的、可以立刻做的深呼吸或正念小任务，适合当下执行，不超过 25 字。
[/QUICK_ACTION]`;
}

function getClient() {
  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) throw new Error("DEEPSEEK_API_KEY not set");
  return new OpenAI({ apiKey, baseURL: "https://api.deepseek.com" });
}

export async function* streamTherapy(result: EmotionResult): AsyncGenerator<string> {
  const client = getClient();

  const stream = await client.chat.completions.create({
    model: "deepseek-chat",
    max_tokens: 512,
    temperature: 0.7,
    stream: true,
    messages: [
      {
        role: "system",
        content:
          "你是一个温暖、专业的心理咨询师。严格按用户要求的格式输出，不要添加额外说明。",
      },
      { role: "user", content: buildPrompt(result) },
    ],
  });

  for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta?.content;
    if (content) yield content;
  }
}

export function parseTherapyText(raw: string): TherapyResult {
  const strategyMatch = raw.match(/\[STRATEGY\]([\s\S]*?)\[\/STRATEGY\]/);
  const actionMatch = raw.match(/\[QUICK_ACTION\]([\s\S]*?)\[\/QUICK_ACTION\]/);

  return {
    strategy: strategyMatch?.[1]?.trim() ?? "",
    quick_action: actionMatch?.[1]?.trim() ?? "",
  };
}
