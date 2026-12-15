import { NextResponse } from "next/server";
import { awardXpForUser, dbAll, dbRun } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  const scores = await dbAll(
    "SELECT * FROM user_vision_scores WHERE user_id = ? ORDER BY score DESC LIMIT 30",
    [user.id]
  );
  return NextResponse.json({ scores });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  const body = (await request.json()) as {
    mode: string;
    score: number;
    accuracy?: number;
  };
  const now = new Date().toISOString();
  await dbRun(
    "INSERT INTO user_vision_scores (user_id, mode, score, accuracy, played_at) VALUES (?, ?, ?, ?, ?)",
    [user.id, body.mode, body.score, body.accuracy ?? 100, now]
  );

  if (body.score > 0) {
    await awardXpForUser(user.id, Math.min(40, body.score * 2));
  }
  return NextResponse.json({ ok: true });
}
