import { NextResponse } from "next/server";
import { analyzeEmotion } from "@/lib/agent-a";

export async function POST(request: Request) {
  const { text } = await request.json();

  if (!text || typeof text !== "string") {
    return NextResponse.json({ error: "text is required" }, { status: 400 });
  }

  const result = await analyzeEmotion(text);
  return NextResponse.json(result);
}
