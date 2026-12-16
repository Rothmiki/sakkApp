import { NextResponse } from "next/server";
import { awardXpForUser, dbAll, dbGet, dbRun } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { scheduleFsrsCard, type FsrsRating } from "@/lib/fsrs";
import { STARTER_PUZZLES } from "@/data/puzzles/starter-puzzles";
import type { ChessPuzzle } from "@/types/chess";

function resolveTodayStart(raw?: string | null): string {
  if (raw && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/.test(raw)) {
    const parsed = new Date(raw);
    if (!Number.isNaN(parsed.getTime())) {
      const diffHours = Math.abs(Date.now() - parsed.getTime()) / (1000 * 60 * 60);
      if (diffHours <= 36) return parsed.toISOString();
    }
  }
  return `${new Date().toISOString().slice(0, 10)}T00:00:00.000Z`;
}

async function getSolvedTodayCount(userId: string, todayStartIso: string): Promise<number> {
  const row = await dbGet<{ c: number }>(
    "SELECT COUNT(*) as c FROM user_puzzle_attempts WHERE user_id = ? AND solved = 1 AND attempted_at >= ?",
    [userId, todayStartIso]
  );
  return Number(row?.c ?? 0);
}

export async function GET(request: Request) {
  const user = await requireAuth();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const theme = searchParams.get("theme") || "all";
  const source = searchParams.get("source") || "all";
  const minRating = parseInt(searchParams.get("minRating") || "0", 10);
  const maxRating = parseInt(searchParams.get("maxRating") || "3000", 10);
  const todayStart = resolveTodayStart(searchParams.get("todayStart"));

  if (source === "personal") {
    const rows = await dbAll<{
      id: string;
      source_game_url: string;
      fen: string;
      user_move_uci: string;
      best_move_uci: string;
      eval_drop_cp: number;
      phase: string;
      classification: string;
      opening_name: string;
      opponent: string;
      source_type: string;
      best_line_uci: string;
      stability: number;
      difficulty: number;
      reps: number;
      lapses: number;
      state: string;
      solved_count: number;
      due_at: string;
    }>(
      `SELECT id, source_game_url, fen, user_move_uci, best_move_uci, eval_drop_cp, phase,
              classification, opening_name, opponent, source_type, best_line_uci,
              stability, difficulty, reps, lapses, state, solved_count, due_at
       FROM user_personal_puzzles
       WHERE user_id = ?
       ORDER BY due_at ASC, eval_drop_cp DESC`,
      [user.id]
    );
    const nowMs = Date.now();
    const dueCount = rows.filter((r) => new Date(r.due_at).getTime() <= nowMs).length;
    const masteredCount = rows.filter((r) => Number(r.stability) >= 5 && Number(r.reps) >= 2).length;
    return NextResponse.json({
      personalPuzzles: rows,
      dueCount,
      masteredCount,
      totalPersonal: rows.length,
    });
  }

  const [extraRows, solvedToday] = await Promise.all([
    dbAll<{
      id: string;
      fen: string;
      moves: string;
      rating: number;
      themes: string;
    }>("SELECT * FROM extra_puzzles LIMIT 200"),
    getSolvedTodayCount(user.id, todayStart),
  ]);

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
    solvedToday,
    totalAvailable: STARTER_PUZZLES.length + extraPuzzles.length,
  });
}

export async function POST(request: Request) {
  const user = await requireAuth();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  const body = (await request.json()) as {
    puzzleId: string;
    motif: string;
    puzzleRating: number;
    solved: boolean;
    timeMs?: number;
    isPersonal?: boolean;
    fsrsRating?: FsrsRating;
    countOnly?: boolean;
    todayStart?: string;
  };

  const puzzleId = String(body.puzzleId || "").slice(0, 100);
  const puzzleRating = Math.max(400, Math.min(3000, Math.round(Number(body.puzzleRating) || 1000)));
  const oldRating = user.tactics_rating;
  const expected = 1 / (1 + Math.pow(10, (puzzleRating - oldRating) / 400));
  const actual = body.solved ? 1 : 0;
  const delta = body.countOnly ? 0 : Math.round(28 * (actual - expected));
  const newRating = Math.max(400, Math.min(2800, oldRating + delta));

  const now = new Date();
  const nowIso = now.toISOString();
  const todayStart = resolveTodayStart(body.todayStart);

  await dbRun(
    "INSERT INTO user_puzzle_attempts (user_id, puzzle_id, motif, rating, solved, time_ms, attempted_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
    [
      user.id,
      puzzleId,
      String(body.motif || "general").slice(0, 60),
      puzzleRating,
      body.solved ? 1 : 0,
      Math.max(0, Math.min(3_600_000, Math.round(Number(body.timeMs) || 0))),
      nowIso,
    ]
  );

  let nextPersonalFsrs: ReturnType<typeof scheduleFsrsCard> | null = null;
  if (body.isPersonal) {
    const existing = await dbGet<{
      stability: number;
      difficulty: number;
      reps: number;
      lapses: number;
      state: "new" | "learning" | "review" | "relearning";
      due_at: string;
    }>(
      "SELECT stability, difficulty, reps, lapses, state, due_at FROM user_personal_puzzles WHERE user_id = ? AND id = ?",
      [user.id, puzzleId]
    );

    const ratingToApply: FsrsRating =
      body.fsrsRating && [1, 2, 3, 4].includes(body.fsrsRating)
        ? body.fsrsRating
        : body.solved
        ? body.countOnly
          ? 2
          : 3
        : 1;

    nextPersonalFsrs = scheduleFsrsCard(existing ?? null, ratingToApply, now);

    await dbRun(
      `UPDATE user_personal_puzzles
       SET solved_count = solved_count + ?,
           stability = ?,
           difficulty = ?,
           reps = ?,
           lapses = ?,
           state = ?,
           due_at = ?
       WHERE user_id = ? AND id = ?`,
      [
        body.solved ? 1 : 0,
        nextPersonalFsrs.stability,
        nextPersonalFsrs.difficulty,
        nextPersonalFsrs.reps,
        nextPersonalFsrs.lapses,
        nextPersonalFsrs.state,
        nextPersonalFsrs.due_at,
        user.id,
        puzzleId,
      ]
    );
  }

  if (!body.countOnly) {
    await dbRun("UPDATE users SET tactics_rating = ? WHERE id = ?", [newRating, user.id]);
  }
  if (body.solved) {
    await awardXpForUser(user.id, body.countOnly ? 8 : 15);
  }

  const solvedToday = await getSolvedTodayCount(user.id, todayStart);

  return NextResponse.json({
    newRating,
    delta,
    solvedToday,
    fsrs: nextPersonalFsrs,
  });
}
