import { NextResponse } from "next/server";
import { streamTherapy, parseTherapyText } from "@/lib/agent-b";
import type { EmotionResult } from "@/types/emotion";

export async function POST(request: Request) {
  const body = await request.json();
  const emotion = body.emotion as EmotionResult;

  if (!emotion?.emotion || !emotion?.summary) {
    return NextResponse.json(
      { error: "invalid emotion result" },
      { status: 400 },
    );
  }

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      let fullText = "";

      try {
        for await (const chunk of streamTherapy(emotion)) {
          fullText += chunk;
          const sse = `data: ${JSON.stringify({ type: "delta", content: chunk })}\n\n`;
          controller.enqueue(encoder.encode(sse));
        }

        const parsed = parseTherapyText(fullText);
        const done = `data: ${JSON.stringify({ type: "done", ...parsed })}\n\n`;
        controller.enqueue(encoder.encode(done));
        controller.close();
      } catch {
        const err = `data: ${JSON.stringify({ type: "error", message: "疗愈建议生成失败" })}\n\n`;
        controller.enqueue(encoder.encode(err));
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
