import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { dbAll, dbRun } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { matchOpeningCourse } from "@/data/openings";
import type { ColorSide, GameReviewResult } from "@/types/chess";

interface SparringRow {
  id: string;
  source: "opening-spar" | "endgame-spar" | "bot-play";
  course_slug: string;
  opening_name: string;
  variation_name: string;
  user_side: ColorSide;
  stockfish_elo: number;
  outcome: "win" | "loss" | "draw";
  reason: string;
  plies: number;
  good_moves: number;
  inaccuracies: number;
  mistakes: number;
  blunders: number;
  played_at: string;
}

interface ChessComRow {
  game_url: string;
  username: string;
  user_color: ColorSide;
  white_elo: number;
  black_elo: number;
  end_time: number;
  result: "win" | "loss" | "draw";
  time_class: string;
  eco_code: string;
  opening_name: string;
  white_accuracy: number | null;
  black_accuracy: number | null;
  review_json: string | null;
}

const LIVE_CLASSES = new Set(["rapid", "blitz", "bullet"]);
const ONLINE_CLASSES = new Set(["rapid", "blitz", "bullet", "daily"]);

interface RotationRow {
  course_slug: string;
  status: "learning" | "active" | "mastered";
}

function summarizeSparRows(rows: SparringRow[]) {
  const total = rows.length;
  let wins = 0;
  let draws = 0;
  let losses = 0;
  let eloSum = 0;
  let bestWinElo = 0;
  let pliesSum = 0;
  let totalGood = 0;
  let totalInaccuracies = 0;
  let totalMistakes = 0;
  let totalBlunders = 0;

  for (const r of rows) {
    if (r.outcome === "win") {
      wins += 1;
      if (Number(r.stockfish_elo) > bestWinElo) bestWinElo = Number(r.stockfish_elo);
    } else if (r.outcome === "draw") {
      draws += 1;
    } else {
      losses += 1;
    }
    eloSum += Number(r.stockfish_elo) || 0;
    pliesSum += Number(r.plies) || 0;
    totalGood += Number(r.good_moves) || 0;
    totalInaccuracies += Number(r.inaccuracies) || 0;
    totalMistakes += Number(r.mistakes) || 0;
    totalBlunders += Number(r.blunders) || 0;
  }

  return {
    total,
    wins,
    draws,
    losses,
    winRate: total > 0 ? Math.round((wins / total) * 100) : 0,
    scoreRate: total > 0 ? Math.round(((wins + draws * 0.5) / total) * 100) : 0,
    avgElo: total > 0 ? Math.round(eloSum / total) : 0,
    bestWinElo,
    avgPlies: total > 0 ? Math.round(pliesSum / total) : 0,
    totalGood,
    totalInaccuracies,
    totalMistakes,
    totalBlunders,
    blundersPerGame: total > 0 ? Number((totalBlunders / total).toFixed(2)) : 0,
    mistakesPerGame: total > 0 ? Number((totalMistakes / total).toFixed(2)) : 0,
  };
}

export async function GET(request: Request) {
  const user = await requireAuth();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const timeClassFilter = (searchParams.get("timeClass") || "live").trim().toLowerCase();
  const savedChessCom = (user.chesscom_username || "").trim().toLowerCase();

  const [sparRows, rotationRows, rawChesscomRows] = await Promise.all([
    dbAll<SparringRow>(
      `SELECT id, source, course_slug, opening_name, variation_name, user_side, stockfish_elo,
              outcome, reason, plies, good_moves, inaccuracies, mistakes, blunders, played_at
       FROM user_sparring_matches
       WHERE user_id = ?
       ORDER BY played_at DESC`,
      [user.id]
    ),
    dbAll<RotationRow>(
      "SELECT course_slug, status FROM user_opening_rotation WHERE user_id = ?",
      [user.id]
    ),
    savedChessCom
      ? dbAll<ChessComRow>(
          `SELECT game_url, username, user_color, white_elo, black_elo, end_time, result, time_class, eco_code, opening_name,
                  white_accuracy, black_accuracy, review_json
           FROM user_chesscom_games
           WHERE user_id = ? AND LOWER(username) = ?
           ORDER BY end_time DESC
           LIMIT 1000`,
          [user.id, savedChessCom]
        )
      : dbAll<ChessComRow>(
          `SELECT game_url, username, user_color, white_elo, black_elo, end_time, result, time_class, eco_code, opening_name,
                  white_accuracy, black_accuracy, review_json
           FROM user_chesscom_games
           WHERE user_id = ?
           ORDER BY end_time DESC
           LIMIT 1000`,
          [user.id]
        ),
  ]);

  const onlineCcRows = rawChesscomRows.filter((r) =>
    ONLINE_CLASSES.has((r.time_class || "").toLowerCase())
  );
  const timeClassCounts = {
    live: 0,
    rapid: 0,
    blitz: 0,
    bullet: 0,
    daily: 0,
    all: onlineCcRows.length,
  };
  for (const r of onlineCcRows) {
    const tc = (r.time_class || "").toLowerCase();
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

  const chesscomRows = onlineCcRows.filter((r) => {
    const tc = (r.time_class || "").toLowerCase();
    if (timeClassFilter === "all") return true;
    if (timeClassFilter === "live") return LIVE_CLASSES.has(tc);
    return tc === timeClassFilter;
  });

  const rotationBySlug = new Map(rotationRows.map((r) => [r.course_slug, r.status]));

  // 1. Stockfish Sparring & Bot Statistics
  const sparOverall = summarizeSparRows(sparRows);
  const sparBySide = {
    white: summarizeSparRows(sparRows.filter((r) => r.user_side === "white")),
    black: summarizeSparRows(sparRows.filter((r) => r.user_side === "black")),
  };
  const sparByMode = {
    middlegame: summarizeSparRows(sparRows.filter((r) => r.source === "opening-spar")),
    endgame: summarizeSparRows(sparRows.filter((r) => r.source === "endgame-spar")),
    botPlay: summarizeSparRows(sparRows.filter((r) => r.source === "bot-play")),
  };

  const brackets = [
    { label: "600–999", min: 0, max: 999 },
    { label: "1000–1399", min: 1000, max: 1399 },
    { label: "1400–1799", min: 1400, max: 1799 },
    { label: "1800+", min: 1800, max: 9999 },
  ];
  const sparByEloBracket = brackets.map((b) => {
    const subset = sparRows.filter((r) => r.stockfish_elo >= b.min && r.stockfish_elo <= b.max);
    const s = summarizeSparRows(subset);
    return {
      bracket: b.label,
      games: s.total,
      wins: s.wins,
      draws: s.draws,
      losses: s.losses,
      scoreRate: s.scoreRate,
      blundersPerGame: s.blundersPerGame,
    };
  });

  // Group sparring by Opening + Side
  const sparOpeningMap = new Map<string, SparringRow[]>();
  for (const r of sparRows) {
    const family = (r.opening_name || "Free Play").split(":")[0].trim() || "Free Play";
    const slug = r.course_slug || matchOpeningCourse(family, r.user_side)?.slug || "";
    const key = `${r.user_side}::${slug || family}`;
    const list = sparOpeningMap.get(key) ?? [];
    list.push(r);
    sparOpeningMap.set(key, list);
  }

  const sparByOpening = Array.from(sparOpeningMap.entries())
    .map(([key, list]) => {
      const s = summarizeSparRows(list);
      const first = list[0];
      const family = (first.opening_name || "Free Play").split(":")[0].trim() || "Free Play";
      const slug = first.course_slug || matchOpeningCourse(family, first.user_side)?.slug || "";
      return {
        key,
        courseSlug: slug || null,
        openingName: family,
        side: first.user_side,
        games: s.total,
        wins: s.wins,
        draws: s.draws,
        losses: s.losses,
        winRate: s.winRate,
        scoreRate: s.scoreRate,
        avgElo: s.avgElo,
        bestWinElo: s.bestWinElo,
        blundersPerGame: s.blundersPerGame,
        mistakesPerGame: s.mistakesPerGame,
        rotationStatus: slug ? rotationBySlug.get(slug) ?? null : null,
      };
    })
    .sort((a, b) => b.games - a.games || b.scoreRate - a.scoreRate);

  // 2. Chess.com + Stockfish 19 Game Review Statistics
  const summarizeChessCom = (rows: ChessComRow[]) => {
    let wins = 0;
    let draws = 0;
    let losses = 0;
    let reviewed = 0;
    let accSum = 0;
    let bestAcc = 0;
    let blunders = 0;
    let mistakes = 0;
    let inaccuracies = 0;
    let brilliant = 0;

    for (const r of rows) {
      if (r.result === "win") wins += 1;
      else if (r.result === "draw") draws += 1;
      else losses += 1;

      const myAcc = r.user_color === "white" ? r.white_accuracy : r.black_accuracy;
      if (myAcc !== null && Number.isFinite(Number(myAcc))) {
        reviewed += 1;
        const a = Number(myAcc);
        accSum += a;
        if (a > bestAcc) bestAcc = a;
      }

      if (r.review_json) {
        try {
          const parsed = JSON.parse(r.review_json) as GameReviewResult;
          const summary = parsed.summary?.[r.user_color];
          if (summary) {
            blunders += summary.blunder || 0;
            mistakes += summary.mistake || 0;
            inaccuracies += summary.inaccuracy || 0;
            brilliant += (summary.brilliant || 0) + (summary.great || 0);
          }
        } catch {
          // ignore malformed JSON
        }
      }
    }

    const total = rows.length;
    return {
      total,
      reviewed,
      wins,
      draws,
      losses,
      winRate: total > 0 ? Math.round((wins / total) * 100) : 0,
      scoreRate: total > 0 ? Math.round(((wins + draws * 0.5) / total) * 100) : 0,
      avgAccuracy: reviewed > 0 ? Number((accSum / reviewed).toFixed(1)) : null,
      bestAccuracy: reviewed > 0 ? Number(bestAcc.toFixed(1)) : null,
      blunders,
      mistakes,
      inaccuracies,
      brilliant,
    };
  };

  const ccOverall = summarizeChessCom(chesscomRows);
  const ccBySide = {
    white: summarizeChessCom(chesscomRows.filter((r) => r.user_color === "white")),
    black: summarizeChessCom(chesscomRows.filter((r) => r.user_color === "black")),
  };

  const ccOpeningMap = new Map<string, ChessComRow[]>();
  for (const r of chesscomRows) {
    const family = (r.opening_name || "Unknown").split(":")[0].trim() || "Unknown";
    const key = `${r.user_color}::${family}`;
    const list = ccOpeningMap.get(key) ?? [];
    list.push(r);
    ccOpeningMap.set(key, list);
  }

  const ccByOpening = Array.from(ccOpeningMap.entries())
    .map(([key, list]) => {
      const s = summarizeChessCom(list);
      const first = list[0];
      const family = (first.opening_name || "Unknown").split(":")[0].trim() || "Unknown";
      const matched = matchOpeningCourse(family, first.user_color);
      return {
        key,
        opening: family,
        eco: first.eco_code || "",
        side: first.user_color,
        games: s.total,
        reviewed: s.reviewed,
        wins: s.wins,
        draws: s.draws,
        losses: s.losses,
        winRate: s.winRate,
        scoreRate: s.scoreRate,
        avgAccuracy: s.avgAccuracy,
        blunders: s.blunders,
        mistakes: s.mistakes,
        courseSlug: matched?.slug ?? null,
        rotationStatus: matched ? rotationBySlug.get(matched.slug) ?? null : null,
      };
    })
    .sort((a, b) => b.games - a.games);

  // 3. Time-Series Datasets for Graphical Analytics
  const chronologicalCc = [...chesscomRows].reverse();
  const ratingSeries = chronologicalCc
    .map((r, idx) => {
      const myElo = Number(r.user_color === "white" ? r.white_elo : r.black_elo) || 0;
      const d = r.end_time ? new Date(Number(r.end_time) * 1000) : null;
      const date = d && !Number.isNaN(d.getTime()) ? d.toISOString().slice(5, 10) : `#${idx + 1}`;
      return {
        idx: idx + 1,
        date,
        elo: myElo,
        timeClass: r.time_class,
        result: r.result,
        opening: (r.opening_name || "").split(":")[0].trim(),
      };
    })
    .filter((p) => p.elo > 0)
    .slice(-120);

  const accuracySeries = chronologicalCc
    .map((r, idx) => {
      const myAcc = r.user_color === "white" ? r.white_accuracy : r.black_accuracy;
      if (myAcc === null || !Number.isFinite(Number(myAcc))) return null;
      let blunders = 0;
      let mistakes = 0;
      if (r.review_json) {
        try {
          const parsed = JSON.parse(r.review_json) as GameReviewResult;
          const sum = parsed.summary?.[r.user_color];
          if (sum) {
            blunders = sum.blunder || 0;
            mistakes = sum.mistake || 0;
          }
        } catch {
          // ignore
        }
      }
      const d = r.end_time ? new Date(Number(r.end_time) * 1000) : null;
      const date = d && !Number.isNaN(d.getTime()) ? d.toISOString().slice(5, 10) : `#${idx + 1}`;
      return {
        idx: idx + 1,
        date,
        accuracy: Number(Number(myAcc).toFixed(1)),
        blunders,
        mistakes,
        result: r.result,
        opening: (r.opening_name || "").split(":")[0].trim(),
      };
    })
    .filter((p): p is NonNullable<typeof p> => p !== null)
    .slice(-60);

  let runPts = 0;
  const sparringTrendSeries = [...sparRows]
    .reverse()
    .slice(-60)
    .map((r, idx) => {
      runPts += r.outcome === "win" ? 1 : r.outcome === "draw" ? 0.5 : 0;
      const date = r.played_at ? r.played_at.slice(5, 10) : `#${idx + 1}`;
      return {
        idx: idx + 1,
        date,
        elo: Number(r.stockfish_elo) || 0,
        blunders: Number(r.blunders) || 0,
        mistakes: Number(r.mistakes) || 0,
        outcome: r.outcome,
        opening: (r.opening_name || "Free Play").split(":")[0].trim(),
        runningScorePct: Math.round((runPts / (idx + 1)) * 100),
      };
    });

  return NextResponse.json({
    chesscomUsername: user.chesscom_username || "",
    sparring: {
      overall: sparOverall,
      bySide: sparBySide,
      byMode: sparByMode,
      byEloBracket: sparByEloBracket,
      byOpening: sparByOpening,
      recentMatches: sparRows.slice(0, 12),
      trendSeries: sparringTrendSeries,
    },
    chesscomReview: {
      activeTimeClass: timeClassFilter,
      timeClassCounts,
      overall: ccOverall,
      bySide: ccBySide,
      byOpening: ccByOpening,
      ratingSeries,
      accuracySeries,
    },
  });
}

export async function POST(request: Request) {
  const user = await requireAuth();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      source?: string;
      courseSlug?: string;
      openingName?: string;
      variationName?: string;
      userSide?: string;
      stockfishElo?: number;
      outcome?: string;
      reason?: string;
      plies?: number;
      goodMoves?: number;
      inaccuracies?: number;
      mistakes?: number;
      blunders?: number;
    };

    const source =
      body.source === "endgame-spar" || body.source === "bot-play"
        ? body.source
        : "opening-spar";
    const userSide: ColorSide = body.userSide === "black" ? "black" : "white";
    const outcome =
      body.outcome === "win" || body.outcome === "draw" ? body.outcome : "loss";
    const stockfishElo = Math.max(400, Math.min(3200, Math.round(Number(body.stockfishElo) || 1000)));
    const plies = Math.max(0, Math.min(600, Math.round(Number(body.plies) || 0)));
    const goodMoves = Math.max(0, Math.min(300, Math.round(Number(body.goodMoves) || 0)));
    const inaccuracies = Math.max(0, Math.min(300, Math.round(Number(body.inaccuracies) || 0)));
    const mistakes = Math.max(0, Math.min(300, Math.round(Number(body.mistakes) || 0)));
    const blunders = Math.max(0, Math.min(300, Math.round(Number(body.blunders) || 0)));

    const courseSlug = typeof body.courseSlug === "string" ? body.courseSlug.trim().slice(0, 80) : "";
    const openingName =
      typeof body.openingName === "string" ? body.openingName.trim().slice(0, 120) : "";
    const variationName =
      typeof body.variationName === "string" ? body.variationName.trim().slice(0, 160) : "";
    const reason = typeof body.reason === "string" ? body.reason.trim().slice(0, 120) : "";

    const id = `spar_${crypto.randomBytes(8).toString("hex")}`;
    const playedAt = new Date().toISOString();

    await dbRun(
      `INSERT INTO user_sparring_matches (
        id, user_id, source, course_slug, opening_name, variation_name, user_side,
        stockfish_elo, outcome, reason, plies, good_moves, inaccuracies, mistakes, blunders, played_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        user.id,
        source,
        courseSlug,
        openingName,
        variationName,
        userSide,
        stockfishElo,
        outcome,
        reason,
        plies,
        goodMoves,
        inaccuracies,
        mistakes,
        blunders,
        playedAt,
      ]
    );

    return NextResponse.json({ ok: true, id }, { status: 201 });
  } catch (err) {
    console.error("[stats/stockfish] POST error:", err);
    return NextResponse.json({ error: "Failed to record match stats." }, { status: 500 });
  }
}
