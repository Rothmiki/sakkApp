import { NextResponse } from "next/server";
import { awardXpForUser, dbAll, dbGet, dbRun } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { scheduleFsrsCard, type FsrsRating } from "@/lib/fsrs";
import { getOpeningCourseBySlug } from "@/data/openings";
import type { FsrsCard } from "@/types/chess";

export async function GET(request: Request) {
  const user = await requireAuth();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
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
  const user = await requireAuth();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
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

  if (rating >= 3) {
    await awardXpForUser(user.id, 10);
  }

  // Auto-track any drilled opening course as 'learning' in the user's rotation if not already tracked
  const baseCourse = getOpeningCourseBySlug(body.courseId);
  if (baseCourse) {
    await dbRun(
      `INSERT OR IGNORE INTO user_opening_rotation (user_id, course_slug, side, status, updated_at)
       VALUES (?, ?, ?, 'learning', ?)`,
      [user.id, baseCourse.slug, baseCourse.side, new Date().toISOString()]
    );
  }

  return NextResponse.json({ card: { ...body, ...next } });
}
