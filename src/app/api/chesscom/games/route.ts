import { NextResponse } from "next/server";
import { awardXpForUser, dbAll, dbGet, dbRun } from "@/lib/db";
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

const LIVE_CLASSES = new Set(["rapid", "blitz", "bullet"]);
const ONLINE_CLASSES = new Set(["rapid", "blitz", "bullet", "daily"]);

function matchesTimeClass(tc: string, filter: string): boolean {
  const norm = (tc || "").toLowerCase();
  if (!ONLINE_CLASSES.has(norm)) return false;
  if (filter === "all") return true;
  if (filter === "live") return LIVE_CLASSES.has(norm);
  return norm === filter;
}

export async function GET(request: Request) {
  const user = await requireAuth();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const username = searchParams.get("username")?.trim().toLowerCase();
  const timeClass = searchParams.get("timeClass")?.trim().toLowerCase() || "live";
  const resultFilter = searchParams.get("result")?.trim().toLowerCase() || "all";
  const openingFilter = searchParams.get("opening")?.trim().toLowerCase() || "";
  const limit = Math.max(10, Math.min(500, parseInt(searchParams.get("limit") || "50", 10) || 50));
  const offset = Math.max(0, parseInt(searchParams.get("offset") || "0", 10) || 0);

  const rawGames = username
    ? await dbAll<StoredGameRow>(
        "SELECT * FROM user_chesscom_games WHERE user_id = ? AND LOWER(username) = ? ORDER BY end_time DESC LIMIT 1000",
        [user.id, username]
      )
    : await dbAll<StoredGameRow>(
        "SELECT * FROM user_chesscom_games WHERE user_id = ? ORDER BY end_time DESC LIMIT 1000",
        [user.id]
      );

  // Only online standard modes (rapid, blitz, bullet, daily)
  const onlineGames = rawGames.filter((g) => ONLINE_CLASSES.has((g.time_class || "").toLowerCase()));

  const timeClassCounts = {
    live: 0,
    rapid: 0,
    blitz: 0,
    bullet: 0,
    daily: 0,
    all: onlineGames.length,
  };
  for (const g of onlineGames) {
    const tc = (g.time_class || "").toLowerCase();
    if (tc === "rapid") {
      timeClassCounts.rapid += 1;
      timeClassCounts.live += 1;
    } else if (tc === "blitz") {
      timeClassCounts.blitz += 1;
      timeClassCounts.live += 1;
    } else if (tc === "bullet") {
      timeClassCounts.bullet += 1;
      timeClassCounts.live += 1;
    } else if (tc === "daily") {
      timeClassCounts.daily += 1;
    }
  }

  const modeFilteredGames = onlineGames.filter((g) => matchesTimeClass(g.time_class, timeClass));

  // Opening scoreboard covers ALL synced games matching the selected online game mode!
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

  for (const g of modeFilteredGames) {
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

  const filteredGames = modeFilteredGames.filter((g) => {
    if (resultFilter !== "all" && g.result !== resultFilter) return false;
    if (openingFilter && !g.opening_name.toLowerCase().includes(openingFilter)) return false;
    return true;
  });

  const pagedGames = filteredGames.slice(offset, offset + limit);

  return NextResponse.json({
    games: pagedGames,
    totalCount: modeFilteredGames.length,
    filteredCount: filteredGames.length,
    hasMore: offset + limit < filteredGames.length,
    timeClassCounts,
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
    const gameMeta = await dbGet<{ white_user: string; black_user: string; opening_name: string }>(
      "SELECT white_user, black_user, opening_name FROM user_chesscom_games WHERE user_id = ? AND game_url = ?",
      [user.id, body.gameUrl]
    );
    const opponent = gameMeta
      ? body.userColor === "white"
        ? gameMeta.black_user
        : gameMeta.white_user
      : "";
    const openingName = (body.review.openingName || gameMeta?.opening_name || "").slice(0, 120);

    const blunders = extractPersonalBlunders(body.gameUrl, body.review, body.userColor);
    for (const b of blunders) {
      await dbRun(
        `INSERT INTO user_personal_puzzles (
          user_id, id, source_game_url, fen, user_move_uci, best_move_uci, eval_drop_cp,
          phase, classification, opening_name, opponent, source_type, best_line_uci,
          stability, difficulty, reps, lapses, state, solved_count, due_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'chesscom', ?, 0.4, 5.0, 0, 0, 'new', 0, ?)
        ON CONFLICT(user_id, id) DO UPDATE SET
          opening_name = excluded.opening_name,
          opponent = excluded.opponent,
          best_line_uci = excluded.best_line_uci,
          eval_drop_cp = excluded.eval_drop_cp`,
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
          openingName,
          opponent.slice(0, 80),
          b.bestLineUci.join(" "),
          now,
        ]
      );
      savedBlunders++;
    }
  }

  await awardXpForUser(user.id, 30);
  return NextResponse.json({ ok: true, savedBlunders });
}
