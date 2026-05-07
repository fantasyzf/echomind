import { NextResponse } from "next/server";
import { saveRecord, getHistory } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { inputText, emotion, therapy } = body;

    if (!inputText || !emotion?.emotion || !therapy?.strategy) {
      return NextResponse.json({ error: "缺少必要字段" }, { status: 400 });
    }

    const record = await saveRecord({ inputText, emotion, therapy });
    return NextResponse.json(record, { status: 201 });
  } catch (e) {
    return NextResponse.json(
      { error: (e as Error).message },
      { status: 500 },
    );
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = Math.min(parseInt(searchParams.get("limit") ?? "20"), 100);
    const records = await getHistory(limit);
    return NextResponse.json(records);
  } catch (e) {
    return NextResponse.json(
      { error: (e as Error).message },
      { status: 500 },
    );
  }
}
