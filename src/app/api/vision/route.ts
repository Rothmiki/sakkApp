import { NextResponse } from "next/server";
import { awardXpForUser, dbAll, dbRun } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

const VALID_VISION_MODES = new Set(["coordinates", "color", "hanging", "moves", "knight"]);

export async function GET() {
  const user = await requireAuth();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  const scores = await dbAll(
    "SELECT * FROM user_vision_scores WHERE user_id = ? ORDER BY score DESC LIMIT 30",
    [user.id]
  );
  return NextResponse.json({ scores });
}

export async function POST(request: Request) {
  const user = await requireAuth();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  const body = (await request.json()) as {
    mode?: string;
    score?: number;
    accuracy?: number;
  };

  const mode = typeof body.mode === "string" && VALID_VISION_MODES.has(body.mode)
    ? body.mode
    : "coordinates";
  const score = Math.max(0, Math.min(500, Math.round(Number(body.score) || 0)));
  const accuracy = Math.max(0, Math.min(100, Math.round(Number(body.accuracy ?? 100))));

  const now = new Date().toISOString();
  await dbRun(
    "INSERT INTO user_vision_scores (user_id, mode, score, accuracy, played_at) VALUES (?, ?, ?, ?, ?)",
    [user.id, mode, score, accuracy, now]
  );

  if (score > 0) {
    await awardXpForUser(user.id, Math.min(40, score * 2));
  }
  return NextResponse.json({ ok: true });
}
