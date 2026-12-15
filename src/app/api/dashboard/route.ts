import { NextResponse } from "next/server";
import { dbAll, dbGet } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { ALL_OPENING_COURSES } from "@/data/openings";
import { STARTER_PUZZLES } from "@/data/puzzles/starter-puzzles";
import { getAllEcoOpenings } from "@/lib/eco";

export async function GET() {
  const profile = await requireAuth();
  if (!profile) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  const uid = profile.id;

  const fsrsAll = await dbAll<{ due_at: string }>(
    "SELECT due_at FROM user_fsrs_cards WHERE user_id = ?",
    [uid]
  );
  const now = Date.now();
  const fsrsDue = fsrsAll.filter((c) => new Date(c.due_at).getTime() <= now).length;

  const puzzlesSolved = Number(
    (
      await dbGet<{ c: number }>(
        "SELECT COUNT(*) as c FROM user_puzzle_attempts WHERE user_id = ? AND solved = 1",
        [uid]
      )
    )?.c ?? 0
  );
  const personalBlunders = Number(
    (
      await dbGet<{ c: number }>(
        "SELECT COUNT(*) as c FROM user_personal_puzzles WHERE user_id = ?",
        [uid]
      )
    )?.c ?? 0
  );
  const gamesSynced = Number(
    (
      await dbGet<{ c: number }>(
        "SELECT COUNT(*) as c FROM user_chesscom_games WHERE user_id = ?",
        [uid]
      )
    )?.c ?? 0
  );
  const gamesReviewed = Number(
    (
      await dbGet<{ c: number }>(
        "SELECT COUNT(*) as c FROM user_chesscom_games WHERE user_id = ? AND review_json IS NOT NULL",
        [uid]
      )
    )?.c ?? 0
  );
  const visionBest = Number(
    (
      await dbGet<{ m: number | null }>(
        "SELECT MAX(score) as m FROM user_vision_scores WHERE user_id = ?",
        [uid]
      )
    )?.m ?? 0
  );

  const totalChapters = ALL_OPENING_COURSES.reduce((acc, c) => acc + c.lines.length, 0);

  return NextResponse.json({
    profile,
    counts: {
      openingCourses: ALL_OPENING_COURSES.length,
      totalChapters,
      ecoOpenings: getAllEcoOpenings().length,
      verifiedPuzzles: STARTER_PUZZLES.length,
      fsrsLearned: fsrsAll.length,
      fsrsDue,
      puzzlesSolved,
      personalBlunders,
      gamesSynced,
      gamesReviewed,
      visionBest,
    },
  });
}
