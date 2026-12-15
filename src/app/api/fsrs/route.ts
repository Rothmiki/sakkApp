import { NextResponse } from "next/server";
import { awardXpForUser, dbAll, dbGet, dbRun, getStorageMode } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { scheduleFsrsCard, type FsrsRating } from "@/lib/fsrs";
import type { FsrsCard } from "@/types/chess";

export async function GET(request: Request) {
  const user = await getCurrentUser();
  const { searchParams } = new URL(request.url);
  const courseId = searchParams.get("courseId");
  const dueOnly = searchParams.get("dueOnly") === "true";

  let rows: FsrsCard[];
  if (courseId) {
    rows = await dbAll<FsrsCard>(
      "SELECT * FROM user_fsrs_cards WHERE user_id = ? AND course_id = ?",
      [user.id, courseId]
    );
  } else {
    rows = await dbAll<FsrsCard>("SELECT * FROM user_fsrs_cards WHERE user_id = ?", [user.id]);
  }

  const now = Date.now();
  if (dueOnly) {
    rows = rows.filter((r) => new Date(r.due_at).getTime() <= now);
  }

  return NextResponse.json({ cards: rows });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  const body = (await request.json()) as {
    cardId: string;
    courseId: string;
    lineId: string;
    fen: string;
    expectedUci: string;
    rating: FsrsRating;
  };

  const rating = Number(body.rating);
  if (
    typeof body.cardId !== "string" ||
    !body.cardId ||
    body.cardId.length > 160 ||
    ![1, 2, 3, 4].includes(rating)
  ) {
    return NextResponse.json({ error: "Invalid FSRS payload." }, { status: 400 });
  }

  // In hosted/multi-user mode, let guests drill freely without polluting the shared 'guest' row
  if (!user.isAuthenticated && getStorageMode() !== "local") {
    const next = scheduleFsrsCard(null, rating as FsrsRating);
    return NextResponse.json({ card: { ...body, ...next }, saved: false });
  }

  const existing = await dbGet<FsrsCard>(
    "SELECT * FROM user_fsrs_cards WHERE user_id = ? AND card_id = ?",
    [user.id, body.cardId]
  );

  const next = scheduleFsrsCard(existing ?? null, rating as FsrsRating);

  await dbRun(
    `INSERT INTO user_fsrs_cards (
      user_id, card_id, course_id, line_id, fen, expected_uci, stability, difficulty, due_at, reps, lapses, state
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(user_id, card_id) DO UPDATE SET
      stability = excluded.stability,
      difficulty = excluded.difficulty,
      due_at = excluded.due_at,
      reps = excluded.reps,
      lapses = excluded.lapses,
      state = excluded.state`,
    [
      user.id,
      body.cardId,
      body.courseId,
      body.lineId,
      body.fen,
      body.expectedUci,
      next.stability,
      next.difficulty,
      next.due_at,
      next.reps,
      next.lapses,
      next.state,
    ]
  );

  if (body.rating >= 3) {
    await awardXpForUser(user.id, 10);
  }

  return NextResponse.json({ card: { ...body, ...next } });
}
