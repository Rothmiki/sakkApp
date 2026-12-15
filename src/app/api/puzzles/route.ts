import { NextResponse } from "next/server";
import { awardXpForUser, dbAll, dbRun, getStorageMode } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { STARTER_PUZZLES } from "@/data/puzzles/starter-puzzles";
import type { ChessPuzzle } from "@/types/chess";

export async function GET(request: Request) {
  const user = await getCurrentUser();
  const { searchParams } = new URL(request.url);
  const theme = searchParams.get("theme") || "all";
  const source = searchParams.get("source") || "all";
  const minRating = parseInt(searchParams.get("minRating") || "0", 10);
  const maxRating = parseInt(searchParams.get("maxRating") || "3000", 10);

  if (source === "personal") {
    const rows = await dbAll(
      "SELECT * FROM user_personal_puzzles WHERE user_id = ? ORDER BY due_at ASC, eval_drop_cp DESC",
      [user.id]
    );
    return NextResponse.json({ personalPuzzles: rows });
  }

  const extraRows = await dbAll<{
    id: string;
    fen: string;
    moves: string;
    rating: number;
    themes: string;
  }>("SELECT * FROM extra_puzzles LIMIT 200");

  const extraPuzzles: ChessPuzzle[] = extraRows.map((r) => ({
    id: r.id,
    fen: r.fen,
    moves: r.moves.trim().split(/\s+/),
    rating: Number(r.rating),
    themes: r.themes.trim().split(/\s+/),
    source: "lichess",
  }));

  let combined = [...STARTER_PUZZLES, ...extraPuzzles];
  if (theme !== "all") {
    combined = combined.filter((p) => p.themes.includes(theme));
  }
  combined = combined.filter((p) => p.rating >= minRating && p.rating <= maxRating);

  return NextResponse.json({
    puzzles: combined,
    tacticsRating: user.tactics_rating,
    totalAvailable: STARTER_PUZZLES.length + extraPuzzles.length,
  });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  const body = (await request.json()) as {
    puzzleId: string;
    motif: string;
    puzzleRating: number;
    solved: boolean;
    timeMs?: number;
    isPersonal?: boolean;
  };

  const puzzleRating = Math.max(400, Math.min(3000, Math.round(Number(body.puzzleRating) || 1000)));
  const oldRating = user.tactics_rating;
  const expected = 1 / (1 + Math.pow(10, (puzzleRating - oldRating) / 400));
  const actual = body.solved ? 1 : 0;
  const delta = Math.round(28 * (actual - expected));
  const newRating = Math.max(400, Math.min(2800, oldRating + delta));

  // In hosted/multi-user mode, let guests solve puzzles freely without mutating the shared 'guest' row
  if (!user.isAuthenticated && getStorageMode() !== "local") {
    return NextResponse.json({ newRating, delta, saved: false });
  }

  const now = new Date().toISOString();

  await dbRun(
    "INSERT INTO user_puzzle_attempts (user_id, puzzle_id, motif, rating, solved, time_ms, attempted_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
    [
      user.id,
      String(body.puzzleId || "").slice(0, 100),
      String(body.motif || "general").slice(0, 60),
      puzzleRating,
      body.solved ? 1 : 0,
      Math.max(0, Math.min(3_600_000, Math.round(Number(body.timeMs) || 0))),
      now,
    ]
  );

  if (body.isPersonal && body.solved) {
    const nextDue = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString();
    await dbRun(
      "UPDATE user_personal_puzzles SET solved_count = solved_count + 1, due_at = ? WHERE user_id = ? AND id = ?",
      [nextDue, user.id, String(body.puzzleId || "").slice(0, 100)]
    );
  }

  await dbRun("UPDATE users SET tactics_rating = ? WHERE id = ?", [newRating, user.id]);
  if (body.solved) {
    await awardXpForUser(user.id, 15);
  }

  return NextResponse.json({ newRating, delta });
}
