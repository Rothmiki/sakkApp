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
  const timeClass = searchParams.get("timeClass")?.trim().toLowerCase() || "all";
  const resultFilter = searchParams.get("result")?.trim().toLowerCase() || "all";
  const openingFilter = searchParams.get("opening")?.trim().toLowerCase() || "";
  const limit = Math.max(10, Math.min(500, parseInt(searchParams.get("limit") || "50", 10) || 50));
  const offset = Math.max(0, parseInt(searchParams.get("offset") || "0", 10) || 0);

  const allGames = username
    ? await dbAll<StoredGameRow>(
        "SELECT * FROM user_chesscom_games WHERE user_id = ? AND LOWER(username) = ? ORDER BY end_time DESC LIMIT 1000",
        [user.id, username]
      )
    : await dbAll<StoredGameRow>(
        "SELECT * FROM user_chesscom_games WHERE user_id = ? ORDER BY end_time DESC LIMIT 1000",
        [user.id]
      );

  // Opening scoreboard covers ALL synced games for this user (not truncated to 40!)
  const opMap = new Map<
    string,
    {
      opening: string;
      family: string;
      side: ColorSide;
      eco: string;
      games: number;
      wins: number;
      draws: number;
      losses: number;
      courseSlug: string | null;
    }
  >();

  for (const g of allGames) {
    const family = g.opening_name.split(":")[0].trim() || "Unknown";
    const key = `${g.user_color}:${family}`;
    const existing = opMap.get(key) ?? {
      opening: `${family} (${g.user_color === "white" ? "White" : "Black"})`,
      family,
      side: g.user_color,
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

  const filteredGames = allGames.filter((g) => {
    if (timeClass !== "all" && g.time_class.toLowerCase() !== timeClass) return false;
    if (resultFilter !== "all" && g.result !== resultFilter) return false;
    if (openingFilter && !g.opening_name.toLowerCase().includes(openingFilter)) return false;
    return true;
  });

  const pagedGames = filteredGames.slice(offset, offset + limit);

  return NextResponse.json({
    games: pagedGames,
    totalCount: allGames.length,
    filteredCount: filteredGames.length,
    hasMore: offset + limit < filteredGames.length,
    openingStats,
  });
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
