import { NextResponse } from "next/server";
import { awardXpForUser, dbAll, dbRun, getStorageMode } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

const VALID_VISION_MODES = new Set(["coordinates", "color", "hanging", "moves", "knight"]);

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
    mode?: string;
    score?: number;
    accuracy?: number;
  };

  const mode = typeof body.mode === "string" && VALID_VISION_MODES.has(body.mode)
    ? body.mode
    : "coordinates";
  const score = Math.max(0, Math.min(500, Math.round(Number(body.score) || 0)));
  const accuracy = Math.max(0, Math.min(100, Math.round(Number(body.accuracy ?? 100))));

  // In hosted/multi-user mode, let guests play Vision Arcade without polluting the shared 'guest' row
  if (!user.isAuthenticated && getStorageMode() !== "local") {
    return NextResponse.json({ ok: true, saved: false });
  }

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
