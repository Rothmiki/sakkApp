import { NextResponse } from "next/server";
import { Chess } from "chess.js";
import { awardXpForUser, dbRun } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { detectOpeningFromMoves } from "@/lib/eco";
import {
  checkRateLimit,
  isSafeChessComArchiveUrl,
  isValidChessComUsername,
  rateLimitExceededResponse,
} from "@/lib/security";

const CHESSCOM_HEADERS = {
  "User-Agent": "ChessForgeApp/2.0 (https://chessforge.vercel.app; study-platform)",
  Accept: "application/json",
};

interface ChessComRawGame {
  url: string;
  pgn?: string;
  time_class?: string;
  rules?: string;
  end_time?: number;
  white: { username: string; rating: number; result: string };
  black: { username: string; rating: number; result: string };
}

function normalizeResult(res: string): "win" | "loss" | "draw" {
  if (res === "win") return "win";
  if (
    res === "agreed" ||
    res === "repetition" ||
    res === "stalemate" ||
    res === "insufficient" ||
    res === "50move" ||
    res === "timevsinsufficient"
  ) {
    return "draw";
  }
  return "loss";
}

export async function POST(request: Request) {
  try {
    const user = await requireAuth();
    if (!user) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    const limit = await checkRateLimit({
      key: `chesscom-sync:${user.id}`,
      limit: 6,
      windowMs: 10 * 60 * 1000,
    });
    if (!limit.allowed) {
      return rateLimitExceededResponse(limit.retryAfterSec);
    }

    const body = (await request.json()) as { username?: string };
    const username = typeof body.username === "string" ? body.username.trim().toLowerCase() : "";
    if (!username || !isValidChessComUsername(username)) {
      return NextResponse.json(
        { error: "Please enter a valid Chess.com username (3–25 letters, numbers, _, -)." },
        { status: 400 }
      );
    }

    const [profileRes, statsRes, archivesRes] = await Promise.all([
      fetch(`https://api.chess.com/pub/player/${encodeURIComponent(username)}`, {
        headers: CHESSCOM_HEADERS,
        cache: "no-store",
      }),
      fetch(`https://api.chess.com/pub/player/${encodeURIComponent(username)}/stats`, {
        headers: CHESSCOM_HEADERS,
        cache: "no-store",
      }),
      fetch(`https://api.chess.com/pub/player/${encodeURIComponent(username)}/games/archives`, {
        headers: CHESSCOM_HEADERS,
        cache: "no-store",
      }),
    ]);

    if (profileRes.status === 404) {
      return NextResponse.json(
        { error: `Chess.com player "${username}" was not found.` },
        { status: 404 }
      );
    }
    if (!profileRes.ok) {
      return NextResponse.json(
        { error: `Chess.com API returned ${profileRes.status}` },
        { status: 502 }
      );
    }

    const profileData = await profileRes.json();
    const statsData = statsRes.ok ? await statsRes.json() : {};
    const archivesData = archivesRes.ok
      ? ((await archivesRes.json()) as { archives?: string[] })
      : { archives: [] };

    const archiveUrls = (archivesData.archives || []).slice(-2).reverse();
    const collected: ChessComRawGame[] = [];

    for (const url of archiveUrls) {
      if (collected.length >= 30) break;
      if (!isSafeChessComArchiveUrl(url)) continue;
      const gRes = await fetch(url, { headers: CHESSCOM_HEADERS, cache: "no-store" });
      if (!gRes.ok) continue;
      const gData = (await gRes.json()) as { games?: ChessComRawGame[] };
      const stdGames = (gData.games || [])
        .filter((g) => g.rules === "chess" && g.pgn)
        .reverse();
      for (const g of stdGames) {
        collected.push(g);
        if (collected.length >= 30) break;
      }
    }

    const rapidRating = statsData?.chess_rapid?.last?.rating;
    const blitzRating = statsData?.chess_blitz?.last?.rating;
    const bestCurrentElo = rapidRating || blitzRating;

    // Only auto-save chesscom_username & Elo if user hasn't set one yet OR is syncing their own saved account
    const savedHandle = (user.chesscom_username || "").trim().toLowerCase();
    const isOwnAccount = !savedHandle || savedHandle === username;
    if (isOwnAccount) {
      if (bestCurrentElo) {
        await dbRun("UPDATE users SET chesscom_username = ?, current_elo = ? WHERE id = ?", [
          username,
          bestCurrentElo,
          user.id,
        ]);
      } else if (!savedHandle) {
        await dbRun("UPDATE users SET chesscom_username = ? WHERE id = ?", [username, user.id]);
      }
    }

    let importedCount = 0;
    for (const g of collected) {
      if (!g.pgn) continue;
      const isWhite = g.white.username.toLowerCase() === username;
      const userColor = isWhite ? "white" : "black";
      const result = normalizeResult(isWhite ? g.white.result : g.black.result);

      let ecoCode = "A00";
      let openingName = "Unclassified Opening";
      try {
        const chess = new Chess();
        chess.loadPgn(g.pgn);
        const det = detectOpeningFromMoves(chess.history());
        if (det.opening) {
          ecoCode = det.opening.eco;
          openingName = det.opening.name;
        }
      } catch {
        // fallback
      }

      const info = await dbRun(
        `INSERT INTO user_chesscom_games (
          user_id, game_url, username, pgn, white_user, black_user, white_elo, black_elo,
          user_color, result, time_class, eco_code, opening_name, end_time
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(user_id, game_url) DO NOTHING`,
        [
          user.id,
          g.url,
          username,
          g.pgn,
          g.white.username,
          g.black.username,
          g.white.rating || 0,
          g.black.rating || 0,
          userColor,
          result,
          g.time_class || "rapid",
          ecoCode,
          openingName,
          g.end_time || 0,
        ]
      );
      if (info.changes > 0) importedCount++;
    }

    if (importedCount > 0) await awardXpForUser(user.id, 25);

    return NextResponse.json({
      profile: {
        username: profileData.username || username,
        avatar: profileData.avatar || null,
        rapid: statsData?.chess_rapid?.last?.rating ?? null,
        blitz: statsData?.chess_blitz?.last?.rating ?? null,
        bullet: statsData?.chess_bullet?.last?.rating ?? null,
      },
      importedCount,
      totalFetched: collected.length,
    });
  } catch (err) {
    console.error("[chesscom/sync] Error:", err);
    return NextResponse.json({ error: "Failed to sync with Chess.com API." }, { status: 500 });
  }
}
