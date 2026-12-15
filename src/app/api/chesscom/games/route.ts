import { NextResponse } from "next/server";
import { awardXpForUser, dbAll, dbRun } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { extractPersonalBlunders } from "@/lib/stockfish/game-review";
import { matchOpeningCourse } from "@/data/openings";
import type { ColorSide, GameReviewResult } from "@/types/chess";

interface StoredGameRow {
  game_url: string;
  username: string;
  pgn: string;
  white_user: string;
  black_user: string;
  white_elo: number;
  black_elo: number;
  user_color: ColorSide;
  result: "win" | "loss" | "draw";
  time_class: string;
  eco_code: string;
  opening_name: string;
  end_time: number;
  review_json: string | null;
  white_accuracy: number | null;
  black_accuracy: number | null;
  analyzed_at: string | null;
}

export async function GET(request: Request) {
  const user = await requireAuth();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const username = searchParams.get("username")?.trim().toLowerCase();

  const games = username
    ? await dbAll<StoredGameRow>(
        "SELECT * FROM user_chesscom_games WHERE user_id = ? AND username = ? ORDER BY end_time DESC LIMIT 40",
        [user.id, username]
      )
    : await dbAll<StoredGameRow>(
        "SELECT * FROM user_chesscom_games WHERE user_id = ? ORDER BY end_time DESC LIMIT 40",
        [user.id]
      );

  const opMap = new Map<
    string,
    { opening: string; eco: string; games: number; wins: number; draws: number; losses: number; courseSlug: string | null }
  >();

  for (const g of games) {
    const family = g.opening_name.split(":")[0].trim() || "Unknown";
    const key = `${g.user_color}:${family}`;
    const existing = opMap.get(key) ?? {
      opening: `${family} (${g.user_color === "white" ? "White" : "Black"})`,
      eco: g.eco_code,
      games: 0,
      wins: 0,
      draws: 0,
      losses: 0,
      courseSlug: matchOpeningCourse(g.opening_name, g.user_color)?.slug ?? null,
    };
    existing.games += 1;
    if (g.result === "win") existing.wins += 1;
    else if (g.result === "draw") existing.draws += 1;
    else existing.losses += 1;
    opMap.set(key, existing);
  }

  const openingStats = Array.from(opMap.values()).sort((a, b) => b.games - a.games);

  return NextResponse.json({ games, openingStats });
}

export async function POST(request: Request) {
  const user = await requireAuth();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const body = (await request.json()) as {
    gameUrl: string;
    review: GameReviewResult;
    userColor: ColorSide;
    saveBlunders?: boolean;
  };

  if (typeof body.gameUrl !== "string" || body.gameUrl.length > 500 || !body.review) {
    return NextResponse.json({ error: "Invalid review payload." }, { status: 400 });
  }
  const serializedReview = JSON.stringify(body.review);
  if (serializedReview.length > 300_000) {
    return NextResponse.json({ error: "Review payload too large." }, { status: 413 });
  }

  const now = new Date().toISOString();

  await dbRun(
    `UPDATE user_chesscom_games
     SET review_json = ?, white_accuracy = ?, black_accuracy = ?, eco_code = ?, opening_name = ?, analyzed_at = ?
     WHERE user_id = ? AND game_url = ?`,
    [
      serializedReview,
      body.review.whiteAccuracy,
      body.review.blackAccuracy,
      body.review.openingEco,
      body.review.openingName,
      now,
      user.id,
      body.gameUrl,
    ]
  );

  let savedBlunders = 0;
  if (body.saveBlunders !== false) {
    const blunders = extractPersonalBlunders(body.gameUrl, body.review, body.userColor);
    for (const b of blunders) {
      await dbRun(
        `INSERT OR REPLACE INTO user_personal_puzzles (
          user_id, id, source_game_url, fen, user_move_uci, best_move_uci, eval_drop_cp, phase, classification, solved_count, due_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)`,
        [
          user.id,
          b.id,
          body.gameUrl,
          b.fen,
          b.userMoveUci,
          b.bestMoveUci,
          b.evalDropCp,
          b.phase,
          b.classification,
          now,
        ]
      );
      savedBlunders++;
    }
  }

  await awardXpForUser(user.id, 30);
  return NextResponse.json({ ok: true, savedBlunders });
}
